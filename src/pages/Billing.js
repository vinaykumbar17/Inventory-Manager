import BillEditor from "../components/BillEditor";
import ProductEntry from "../components/ProductEntry";
import DatabaseError from "../components/DatabaseError";
import useRecords from "../firebase/useRecords";
import {
  saveBill,
  billTotal,
  validPhone,
  normalizedPhone,
} from "../firebase/saveBill";
import { addLine } from "../sales";
import { useState, useEffect, useRef } from "react";

import { doc, getDoc } from "firebase/firestore";

import ReceiptActions from "../components/ReceiptActions";

import { db } from "../firebase/firebase";

function Billing() {
  const inventory = useRecords("products");
  const directory = useRecords("customers");
  const [phone, setPhone] = useState("");
  const [name, setName] = useState("");
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const search = useRef(null);
  const nameInput = useRef(null);
  const regular = directory.records.find(
    (c) => validPhone(phone) && normalizedPhone(c.phone) === phone,
  );
  const customer = {
    phone,
    name: regular?.name || name.trim(),
    id: regular?.id,
  };
  const canBill = validPhone(phone) && !directory.readError && !pending;
  function enter(e, field) {
    if (e.key === "Enter") {
      e.preventDefault();
      field.current?.focus();
    }
  }
  const [billItems, setBillItems] = useState([]);

  const [saved, setSaved] = useState(null);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);
  const total = billTotal(billItems);

  const [shopSettings, setShopSettings] = useState({});

  useEffect(() => {
    fetchShopSettings();
  }, []);

  const fetchShopSettings = async () => {
    try {
      const docRef = doc(db, "settings", "shopSettings");

      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        setShopSettings(docSnap.data());
      }
    } catch (error) {
      console.log(error);
    }
  };

  function addToBill(product, quantity) {
    setBillItems(addLine(billItems, product, quantity));
    setMessage("");
  }

  const generateBill = async () => {
    if (billItems.length === 0) {
      alert("No items added");

      return;
    }

    if (!canBill || saving) return;
    setSaving(true);
    try {
      setSaved(await saveBill(customer, billItems));
    } catch (error) {
      setMessage(error.message);
    } finally {
      setSaving(false);
    }
  };

  if (editing)
    return (
      <BillEditor
        bill={saved}
        onCancel={() => setEditing(false)}
        onSaved={(bill) => {
          setSaved(bill);
          setBillItems(bill.items);
          setEditing(false);
        }}
      />
    );
  return (
    <>
      <h1>{saved ? "Bill saved" : "Billing System"}</h1>
      {saved ? (
        <section className="card" role="status">
          <h3>
            {saved.customerName} &middot; {saved.customerPhone} &middot;{" "}
            {saved.createdAt.toLocaleString()}
          </h3>
          <p>Bill #{saved.id}</p>
        </section>
      ) : (
        <>
          <DatabaseError error={directory.error} retry={directory.retry} />
          <DatabaseError error={inventory.error} retry={inventory.retry} />
          <div className="checkout-customer">
            <label>
              Mobile number (required)
              <input
                autoFocus
                required
                type="tel"
                inputMode="numeric"
                pattern="[0-9]{10}"
                placeholder="10 digits"
                value={phone}
                disabled={saving}
                onChange={(e) => {
                  setPhone(normalizedPhone(e.target.value));
                  setName("");
                  setMessage("");
                }}
                onKeyDown={(e) => {
                  if (validPhone(phone)) enter(e, regular ? search : nameInput);
                }}
              />
            </label>
            <label>
              Name (optional)
              <input
                ref={nameInput}
                placeholder="Leave blank for walk-in"
                disabled={saving}
                readOnly={!!regular}
                value={regular?.name || name}
                onChange={(e) => setName(e.target.value)}
                onKeyDown={(e) => enter(e, search)}
              />
            </label>
            <label>
              Regular customer
              <select
                disabled={saving}
                value={regular?.id || ""}
                onChange={(e) => {
                  const match = directory.records.find(
                    (c) => c.id === e.target.value,
                  );
                  setPhone(normalizedPhone(match?.phone));
                  setName(match?.name || "");
                  setMessage("");
                  if (match) search.current.focus();
                }}
              >
                <option value="">Find a saved customer</option>
                {directory.records.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} - {c.phone}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <p role="status">
            {phone && !validPhone(phone)
              ? "Enter exactly 10 digits."
              : regular
                ? "Regular customer recognized."
                : customer.name
                  ? "This customer will be saved when you generate the bill."
                  : "Walk-in sale. Only the bill will store this mobile number."}
          </p>
          <ProductEntry
            inputRef={search}
            products={inventory.records}
            disabled={saving}
            onAdd={addToBill}
            onPending={setPending}
          />
          {pending && (
            <p>Add the selected product or clear the search before billing.</p>
          )}
          {message && <p role="alert">{message}</p>}
          <hr />
        </>
      )}

      <h2>Bill Summary</h2>

      <table>
        <thead>
          <tr>
            <th>Product</th>

            <th>Quantity</th>

            <th>Price</th>

            <th>Total</th>

            {!saved && <th>Action</th>}
          </tr>
        </thead>

        <tbody>
          {billItems.map((item, index) => (
            <tr key={index}>
              <td>{item.name}</td>

              <td>{item.billQuantity}</td>

              <td>Rs. {item.price}</td>

              <td>Rs. {item.itemTotal}</td>

              {!saved && (
                <td>
                  <button
                    disabled={saving}
                    onClick={() =>
                      setBillItems(
                        billItems.filter((line) => line.id !== item.id),
                      )
                    }
                  >
                    Remove
                  </button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>

      <h2>Total Amount: Rs. {total}</h2>

      {saved ? (
        <button
          onClick={() => {
            setSaved(null);
            setBillItems([]);
            setPhone("");
            setName("");
            setPending(false);
            setMessage("");
          }}
        >
          New Bill
        </button>
      ) : (
        <button
          disabled={saving || !canBill || !billItems.length}
          onClick={generateBill}
        >
          {saving ? "Saving..." : "Generate Bill"}
        </button>
      )}
      {saved && <button onClick={() => setEditing(true)}>Edit Bill</button>}
      <ReceiptActions
        disabled={saving || (!saved && !canBill)}
        shopSettings={shopSettings}
        bill={
          saved || {
            customerName: customer.name || "Walk-in",
            customerPhone: phone,
            items: billItems,
            totalAmount: total,
            createdAt: new Date(),
          }
        }
      />
    </>
  );
}
export default Billing;
