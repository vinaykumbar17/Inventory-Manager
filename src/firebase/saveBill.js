import { collection, doc, runTransaction } from "firebase/firestore";
import { db } from "./firebase";

export function billTotal(items) {
  return (
    items.reduce(
      (sum, item) => sum + Math.round(item.price * 100) * item.billQuantity,
      0,
    ) / 100
  );
}

export function quantities(items) {
  const counts = new Map();
  for (const { id, billQuantity } of items) {
    if (!id || !Number.isSafeInteger(billQuantity) || billQuantity < 1)
      throw new Error(
        "Every item needs a product ID and a positive whole quantity.",
      );
    counts.set(id, (counts.get(id) || 0) + billQuantity);
  }
  return counts;
}

export const validPhone = (phone) => /^[0-9]{10}$/.test(phone);
export function normalizedPhone(value) {
  return String(value ?? "")
    .replace(/[()\s-]/g, "")
    .replace(/^\+91/, "");
}
export async function saveBill(customer, lines, original) {
  if (!original && !validPhone(customer?.phone))
    throw new Error("Enter a 10-digit mobile number.");
  if (!lines.length) throw new Error("Add at least one product.");
  const items = lines.map(({ id, name, price, billQuantity }) => ({
    id,
    name,
    price,
    billQuantity,
    itemTotal: (Math.round(price * 100) * billQuantity) / 100,
  }));
  const after = quantities(items);
  const totalAmount = billTotal(items);
  if (!Number.isSafeInteger(Math.round(totalAmount * 100)))
    throw new Error("Invalid bill total.");
  const ref = original
    ? doc(db, "bills", original.id)
    : doc(collection(db, "bills"));
  const changes = original
    ? {
        items,
        totalAmount,
        revision: (original.revision || 0) + 1,
        updatedAt: new Date(),
      }
    : {
        customerName: customer.name.trim() || "Walk-in",
        customerPhone: customer.phone,
        customerType: customer.name.trim() ? "regular" : "walk-in",
        items,
        totalAmount,
        createdAt: new Date(),
      };
  await runTransaction(db, async (tx) => {
    let before = new Map();
    if (original) {
      const stored = (await tx.get(ref)).data();
      if (!stored || (stored.revision || 0) !== (original.revision || 0)) {
        throw new Error(
          "This bill changed elsewhere. Cancel and reopen it from Bill history.",
        );
      }
      before = quantities(stored.items);
    }
    // Read every changed product before scheduling any writes.
    const ids = [...new Set([...before.keys(), ...after.keys()])];
    const updates = await Promise.all(
      ids.map(async (id) => {
        const delta = (after.get(id) || 0) - (before.get(id) || 0);
        if (!delta) return null;
        const productRef = doc(db, "products", id);
        const product = (await tx.get(productRef)).data();
        const line =
          items.find((item) => item.id === id) ||
          original.items.find((item) => item.id === id);
        if (!product)
          throw new Error(
            line.name +
              " is missing from inventory. Restore the product before changing its quantity.",
          );
        if (
          !before.has(id) &&
          (product.price !== line.price || product.name !== line.name)
        ) {
          throw new Error(line.name + " changed. Remove it and re-add it.");
        }
        const quantity = product.quantity - delta;
        if (!Number.isSafeInteger(quantity) || quantity < 0)
          throw new Error(
            "Not enough stock for " +
              line.name +
              ". Available: " +
              product.quantity,
          );
        return { productRef, quantity };
      }),
    );
    if (!original && changes.customerType === "regular") {
      // Reuse legacy customer IDs. New checkouts for the same phone share one document.
      const customerRef = doc(db, "customers", customer.id || customer.phone);
      const existing = (await tx.get(customerRef)).data();
      if (existing) {
        if (
          normalizedPhone(existing.phone) !== customer.phone ||
          existing.name.trim() !== changes.customerName
        )
          throw new Error(
            "Customer details changed. Check the saved mobile number and name.",
          );
      } else {
        tx.set(customerRef, {
          name: changes.customerName,
          phone: customer.phone,
          createdAt: changes.createdAt,
        });
      }
    }
    for (const { productRef, quantity } of updates.filter(Boolean))
      tx.update(productRef, { quantity });
    if (original) tx.update(ref, changes);
    else tx.set(ref, changes);
  });
  return { ...original, ...changes, id: ref.id };
}
