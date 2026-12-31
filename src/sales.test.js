import { addLine, salesByPeriod } from "./sales";
import { matchPicture } from "./components/ProductPicture";
test("matches phrases and avoids partial matches", () => {
  expect(matchPicture("Amul MILK 500ml").slug).toBe("milk");
  expect(matchPicture("Apple juice").slug).toBe("juice");
  expect(matchPicture("Pineapple").slug).toBeUndefined();
  expect(matchPicture("unknown").icon).toBe("📦");
});
test("merges repeated products without duplicating images or overselling", () => {
  const p = { id: "1", price: 0.1, name: "Apple", quantity: 3, image: "url" };
  const lines = addLine(addLine([], p, 2), p, 1);
  expect(lines).toEqual([
    { id: "1", price: 0.1, name: "Apple", billQuantity: 3, itemTotal: 0.3 },
  ]);
  expect(() => addLine(lines, p, 1)).toThrow();
  expect(() => addLine([], p, 1.5)).toThrow();
});
test("groups local calendar dates and orders by date", () => {
  const bills = [3, 1, 3].map((day) => ({
    createdAt: { toDate: () => new Date(2026, 0, day) },
    totalAmount: 1.1,
    items: [{ billQuantity: 2 }],
  }));
  expect(salesByPeriod(bills, "month")).toEqual([
    { month: "2026-01", sold: 6, revenue: 3.3 },
  ]);
  expect(salesByPeriod(bills, "day")[1]).toEqual({
    day: "2026-01-03",
    sold: 4,
    revenue: 2.2,
  });
});
