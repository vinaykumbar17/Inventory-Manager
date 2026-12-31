import ProductEntry from "./ProductEntry";
import { useState } from "react";
import useRecords from "../firebase/useRecords";
import { saveBill, billTotal } from "../firebase/saveBill";
import DatabaseError from "./DatabaseError";

function valid(q) {
  return Number.isSafeInteger(Number(q)) && Number(q) > 0;
}
function money(value) {
  return "Rs. " + value.toFixed(2);
}

export default function BillEditor({ bill, onSaved, onCancel }) {
  const { records: products, error, report, retry } = useRecords("products");
  const [lines, setLines] = useState(bill.items);
  const [pending, setPending] = useState(false);
  const [busy, setBusy] = useState(false);
  const complete =
    lines.length > 0 && lines.every((line) => valid(line.billQuantity));
  const total = billTotal(lines);
  const difference = Math.round((total - bill.totalAmount) * 100) / 100;
  function change(index, value) {
    setLines(
      lines.map((line, i) =>
        i === index ? { ...line, billQuantity: value } : line,
      ),
    );
  }
  function add(product, amount) {
    const id = product.id;
    const index = lines.findIndex((line) => line.id === id);
    if (index >= 0) {
      change(index, Number(lines[index].billQuantity) + Number(amount));
    } else {
      const { name, price } =
        bill.items.find((line) => line.id === id) || product;
      setLines([...lines, { id, name, price, billQuantity: Number(amount) }]);
    }
  }
  async function submit() {
    if (!complete || busy || pending) return;
    setBusy(true);
    report();
    try {
      const items = lines.map((line) => ({
        ...line,
        billQuantity: Number(line.billQuantity),
      }));
      onSaved(await saveBill(bill.customerName, items, bill));
    } catch (err) {
      report("Bill changes were not saved", err);
      setBusy(false);
    }
  }
  return (
    <>
      <h1>Edit Bill</h1>
      <p>
        {bill.customerName} {bill.customerPhone} &middot; Bill #{bill.id}
      </p>
      <p>
        Existing items keep their billed price. Stock changes when you save.
      </p>
      <ProductEntry
        products={products}
        disabled={busy}
        onAdd={add}
        onPending={setPending}
      />
      <section className="product-form">
        {lines.map((line, i) => (
          <div className="bill-line" key={line.id + "-" + i}>
            <div>
              <strong>{line.name}</strong>
              <br />
              {money(Number(line.price))} each
            </div>
            <div className="quantity-stepper">
              <button
                type="button"
                aria-label={"Decrease " + line.name}
                disabled={
                  busy ||
                  !valid(line.billQuantity) ||
                  Number(line.billQuantity) <= 1
                }
                onClick={() => change(i, Number(line.billQuantity) - 1)}
              >
                &minus;
              </button>
              <input
                aria-label={"Quantity for " + line.name}
                type="number"
                min="1"
                step="1"
                value={line.billQuantity}
                disabled={busy}
                onChange={(e) => change(i, e.target.value)}
              />
              <button
                type="button"
                aria-label={"Increase " + line.name}
                disabled={busy || !valid(line.billQuantity)}
                onClick={() => change(i, Number(line.billQuantity) + 1)}
              >
                +
              </button>
            </div>
            <strong>
              {valid(line.billQuantity) ? money(billTotal([line])) : "-"}
            </strong>
            <button
              disabled={busy}
              onClick={() => setLines(lines.filter((_, index) => index !== i))}
            >
              Remove
            </button>
          </div>
        ))}
        {!complete && (
          <p role="alert">
            {lines.length
              ? "Use positive whole quantities or remove the item."
              : "Add at least one item to save this bill."}
          </p>
        )}
        <p>Original total: {money(bill.totalAmount)}</p>
        {complete && (
          <div aria-live="polite">
            <h2>Updated total: {money(total)}</h2>
            <p>
              {difference === 0
                ? "No change in total"
                : (difference > 0 ? "Increase: " : "Decrease: ") +
                  money(Math.abs(difference))}
            </p>
          </div>
        )}
        {pending && (
          <p>Click Add to Bill or clear the product selection before saving.</p>
        )}
        <DatabaseError error={error} retry={retry} />
        <button disabled={busy || !complete || pending} onClick={submit}>
          {busy ? "Saving..." : "Save changes"}
        </button>{" "}
        <button disabled={busy} onClick={onCancel}>
          Cancel
        </button>
      </section>
    </>
  );
}
