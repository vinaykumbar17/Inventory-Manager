import { saveBill } from "./saveBill";
import { runTransaction } from "firebase/firestore";
jest.mock("./firebase", () => ({ db: {} }));
jest.mock("firebase/firestore", () => ({
  collection: () => "bills",
  doc: (_, path, id) => ({ id, path: path + "/" + id }),
  runTransaction: jest.fn(),
}));
const milk = { id: "m", name: "Milk", price: 25, billQuantity: 10 };
const rice = { id: "r", name: "Rice", price: 45, billQuantity: 2 };
const tea = { id: "t", name: "Tea", price: 10.25, billQuantity: 3 };
const original = {
  id: "sale",
  items: [milk, rice],
  customerName: "Sam",
  createdAt: new Date(),
};
function setup(bill = original) {
  const docs = {
    "bills/sale": bill,
    "products/m": { ...milk, quantity: 1 },
    "products/r": { ...rice, quantity: 0 },
    "products/t": { ...tea, quantity: 4 },
  };
  const update = jest.fn();
  runTransaction.mockImplementationOnce((_, fn) =>
    fn({
      get: async (ref) => ({ data: () => docs[ref.path] }),
      update: (ref, data) => update(ref.path, data),
    }),
  );
  return update;
}
test("reduce, remove and add together, preserving identity and original date", async () => {
  const update = setup();
  const saved = await saveBill(
    "Sam",
    [{ ...milk, billQuantity: 8 }, tea],
    original,
  );
  expect(saved).toMatchObject({
    id: "sale",
    customerName: "Sam",
    createdAt: original.createdAt,
    totalAmount: 230.75,
    revision: 1,
  });
  expect(update).toHaveBeenCalledWith("products/m", { quantity: 3 });
  expect(update).toHaveBeenCalledWith("products/r", { quantity: 2 });
  expect(update).toHaveBeenCalledWith("products/t", { quantity: 1 });
  expect(update).toHaveBeenCalledWith(
    "bills/sale",
    expect.objectContaining({ totalAmount: 230.75 }),
  );
});
test("insufficient stock prevents all updates", async () => {
  const update = setup();
  await expect(
    saveBill("Sam", [{ ...milk, billQuantity: 12 }], original),
  ).rejects.toThrow(/stock/);
  expect(update).not.toHaveBeenCalled();
});
test("stale edits cannot overwrite a newer bill", async () => {
  const update = setup({ ...original, revision: 1 });
  await expect(saveBill("Sam", [rice], original)).rejects.toThrow(
    /changed elsewhere/,
  );
  expect(update).not.toHaveBeenCalled();
});

test.each(["", "Ravi"])(
  "only named checkouts save regular customers: %s",
  async (name) => {
    const set = jest.fn();
    runTransaction.mockImplementationOnce((_, fn) =>
      fn({
        get: async (ref) => ({
          data: () =>
            ref.path.startsWith("products/")
              ? { ...milk, quantity: 20 }
              : undefined,
        }),
        update: jest.fn(),
        set,
      }),
    );
    const phone = "0123456789";
    const bill = await saveBill({ phone, name }, [milk]);
    expect(bill.customerPhone).toBe(phone);
    expect(bill.customerType).toBe(name ? "regular" : "walk-in");
    expect(set).toHaveBeenCalledTimes(name ? 2 : 1);
    if (name)
      expect(set).toHaveBeenCalledWith(
        expect.objectContaining({ path: "customers/" + phone }),
        expect.objectContaining({ name, phone }),
      );
  },
);
test("invalid mobiles never reach Firestore", async () => {
  await expect(
    saveBill({ phone: "123456789a", name: "Sam" }, [milk]),
  ).rejects.toThrow(/10-digit/);
  expect(runTransaction).not.toHaveBeenCalled();
});
