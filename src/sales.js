export function addLine(items, product, amount) {
  const count =
    (items.find((item) => item.id === product.id)?.billQuantity || 0) + amount;
  if (!Number.isSafeInteger(amount) || amount <= 0)
    throw new Error("Enter a positive whole quantity");
  if (!(count <= product.quantity)) throw new Error("Not enough stock");
  const { id, name, price } = product;
  const line = {
    id,
    name,
    price,
    billQuantity: count,
    itemTotal: (Math.round(price * 100) * count) / 100,
  };
  return [...items.filter((item) => item.id !== id), line];
}

export function salesByPeriod(bills, period) {
  const groups = new Map();
  for (const bill of bills) {
    const date = bill.createdAt?.toDate();
    if (!date) continue;
    const key = [date.getFullYear(), date.getMonth() + 1, date.getDate()]
      .slice(0, period === "day" ? 3 : 2)
      .map((n) => String(n).padStart(2, "0"))
      .join("-");
    const row = groups.get(key) || { [period]: key, revenue: 0, sold: 0 };
    row.revenue += Math.round(bill.totalAmount * 100);
    row.sold += (bill.items || []).reduce(
      (sum, item) => sum + Number(item.billQuantity),
      0,
    );
    groups.set(key, row);
  }
  return [...groups.values()]
    .sort((a, b) => a[period].localeCompare(b[period]))
    .map((row) => ({ ...row, revenue: row.revenue / 100 }));
}
