import DatabaseError from "../components/DatabaseError";
import useRecords from "../firebase/useRecords";
import { useState, useRef } from "react";
import {
  collection,
  addDoc,
  doc,
  deleteDoc,
  deleteField,
  updateDoc,
} from "firebase/firestore";
import { db } from "../firebase/firebase";

import ProductTable from "../components/ProductTable";
import ProductPicture from "../components/ProductPicture";
import DashboardCards from "../components/DashboardCards";

const empty = { name: "", category: "", quantity: "", price: "", image: "" };
export default function Products() {
  const {
    records: products,
    error,
    report,
    retry,
    readError,
  } = useRecords("products");
  const [status, setStatus] = useState("");
  const [draft, setDraft] = useState(empty);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("");
  const [role, setRole] = useState("admin");
  const [busy, setBusy] = useState(false);

  const editor = useRef();

  const categories = [
    ...new Set([
      "Grocery",
      "Dairy",
      "Snacks",
      "Beverages",
      ...products.map((p) => p.category).filter(Boolean),
    ]),
  ];
  const visible = products.filter(
    (p) =>
      (!filter || p.category === filter) &&
      p.name?.toLowerCase().includes(search.trim().toLowerCase()),
  );
  function field(key) {
    return {
      value: draft[key] ?? "",
      onChange: (e) => setDraft({ ...draft, [key]: e.target.value }),
    };
  }
  function edit(product) {
    setDraft(product);
    editor.current.open = true;
    editor.current.scrollIntoView({ block: "center" });
  }
  async function save(e) {
    e.preventDefault();
    const { id, name, category, price, quantity, image } = draft;
    const data = {
      name: name.trim(),
      category,
      price: Number(price),
      quantity: Number(quantity),
    };
    if (
      !data.name ||
      !Number.isSafeInteger(data.quantity) ||
      !Number.isFinite(data.price)
    )
      return report("Invalid product", {
        message: "Check product name, quantity and price.",
      });
    if (draft.barcode?.trim()) {
      const code = draft.barcode.trim();
      if (
        products.some(
          (p) => p.id !== id && p.barcode?.toLowerCase() === code.toLowerCase(),
        )
      )
        return report("Invalid barcode", {
          message: "Another product uses this barcode.",
        });
      data.barcode = code;
    } else if (id) data.barcode = deleteField();
    if (image?.trim()) data.image = image.trim();
    else if (id) data.image = deleteField();
    setBusy(true);
    report();
    setStatus("");
    try {
      if (id) await updateDoc(doc(db, "products", id), data);
      else
        await addDoc(collection(db, "products"), {
          ...data,
          createdAt: new Date(),
        });
      setSearch("");
      setFilter("");
      setStatus("Product saved.");
      setDraft(empty);
      editor.current.open = false;
    } catch (err) {
      report("Product was not saved", err);
    } finally {
      setBusy(false);
    }
  }
  async function remove(id) {
    if (!window.confirm("Delete this product?")) return;
    try {
      await deleteDoc(doc(db, "products", id));
      if (draft.id === id) setDraft(empty);
    } catch (err) {
      report("Product was not deleted", err);
    }
  }
  return (
    <>
      <h1>Products</h1>
      {!readError && (
        <DashboardCards
          totalProducts={products.length}
          lowStock={products.filter((p) => p.quantity < 5).length}
        />
      )}
      <DatabaseError error={error} retry={retry} />
      <p role="status">{status}</p>
      {role === "admin" && (
        <details className="product-form" ref={editor}>
          <summary>{draft.id ? "Edit product" : "Add product"}</summary>
          <form onSubmit={save}>
            <div className="fields">
              <label>
                Product name
                <input
                  required
                  placeholder="e.g. Amul milk 1L"
                  {...field("name")}
                />
              </label>
              <label>
                Category
                <select required {...field("category")}>
                  <option value="">Choose category</option>
                  {categories.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </label>
              <label>
                Quantity
                <input required type="number" min="0" {...field("quantity")} />
              </label>
              <label>
                Unit price (₹)
                <input
                  required
                  type="number"
                  min="0"
                  step="0.01"
                  {...field("price")}
                />
              </label>
              <label>
                Custom image URL (optional)
                <input
                  type="url"
                  pattern="https?://.+"
                  placeholder="Automatic from product name"
                  {...field("image")}
                />
              </label>
              <label>
                Barcode (optional)
                <input {...field("barcode")} />
              </label>
              <ProductPicture product={draft} />
            </div>
            <button disabled={busy}>{busy ? "Saving…" : "Save product"}</button>{" "}
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                setDraft(empty);
                editor.current.open = false;
              }}
            >
              Cancel
            </button>
          </form>
          <DatabaseError error={error} retry={retry} />
          <p role="status">{status}</p>
        </details>
      )}
      <div className="tools">
        <input
          type="search"
          aria-label="Search products"
          placeholder="Search products"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          aria-label="Filter category"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <select
          aria-label="View as"
          disabled={busy}
          value={role}
          onChange={(e) => {
            setRole(e.target.value);
            setDraft(empty);
          }}
        >
          <option value="admin">Admin view</option>
          <option value="staff">Staff view</option>
        </select>
      </div>
      {!readError && (
        <ProductTable
          products={visible}
          role={role}
          handleEdit={edit}
          handleDelete={remove}
        />
      )}
    </>
  );
}
