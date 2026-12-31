import BillEditor from "../components/BillEditor";
import { render, screen, fireEvent } from "@testing-library/react";
import { runTransaction } from "firebase/firestore";
import Billing from "./Billing";
import BillHistory from "./BillHistory";
const mockSave = jest.fn();
const mockText = jest.fn();
jest.mock(
  "jspdf",
  () =>
    function PDF() {
      return {
        text: mockText,
        save: mockSave,
        setFont: jest.fn(),
        setFontSize: jest.fn(),
        line: jest.fn(),
        splitTextToSize: (name) => [name],
      };
    },
);
jest.mock("../firebase/firebase", () => ({ db: {} }));
jest.mock("firebase/firestore", () => ({
  collection: (_, path) => path,
  doc: (_, path) => ({ id: "receipt123", path }),
  getDoc: async () => ({ exists: () => false, data: () => ({}) }),
  onSnapshot: (path, cb) => {
    const records = {
      customers: { name: "Sam", phone: "9876543210" },
      products: { barcode: "00123", name: "Milk", price: 25, quantity: 10 },
      bills: {
        customerName: "Sam",
        createdAt: { toDate: () => new Date(2025, 1, 1) },
        totalAmount: 50,
        items: [
          {
            id: "receipt123",
            name: "Milk",
            price: 25,
            billQuantity: 2,
            itemTotal: 50,
          },
        ],
      },
    };
    cb({ docs: [{ id: "receipt123", data: () => records[path] }] });
    return () => {};
  },
  runTransaction: jest.fn(async (_, fn) =>
    fn({
      get: async (ref) => ({
        data: () =>
          ref.path === "customers"
            ? { name: "Sam", phone: "9876543210" }
            : { name: "Milk", price: 25, quantity: 10 },
      }),
      update: jest.fn(),
      set: jest.fn(),
    }),
  ),
}));
test("saved receipt stays available until New Bill", async () => {
  render(<Billing />);
  const [customer, product] = screen.getAllByRole("combobox");
  fireEvent.change(customer, { target: { value: "receipt123" } });
  fireEvent.change(product, { target: { value: "mil" } });
  fireEvent.keyDown(product, { key: "Enter" });
  fireEvent.change(screen.getByRole("spinbutton"), { target: { value: "2" } });
  fireEvent.click(screen.getByText("Add to Bill"));
  fireEvent.click(screen.getByText("Generate Bill"));
  await screen.findByText("Bill saved");
  expect(screen.getByText("Total Amount: Rs. 50")).toBeTruthy();
  expect(screen.queryByText("Generate Bill")).toBeNull();
  fireEvent.click(screen.getByText("Download PDF"));
  expect(mockSave).toHaveBeenCalledWith("Invoice_receipt123.pdf");
  fireEvent.click(screen.getByText("New Bill"));
  expect(screen.getByText("Total Amount: Rs. 0")).toBeTruthy();
  expect(runTransaction).toHaveBeenCalledTimes(1);
});
test("history exports the original receipt without writing stock", async () => {
  render(<BillHistory />);
  fireEvent.click(await screen.findByText("Download PDF"));
  expect(mockText).toHaveBeenCalledWith("Customer: Sam", 20, 45);
  expect(mockSave).toHaveBeenCalledWith("Invoice_receipt123.pdf");
  expect(runTransaction).not.toHaveBeenCalled();
});

test("edit from history can cancel or save a revised quantity", async () => {
  render(<BillHistory />);
  fireEvent.click(screen.getByText("Edit Bill"));
  fireEvent.click(screen.getByText("Remove"));
  expect(screen.getByText("Save changes").disabled).toBe(true);
  fireEvent.click(screen.getByText("Cancel"));
  expect(runTransaction).not.toHaveBeenCalled();
  fireEvent.click(screen.getByText("Edit Bill"));
  fireEvent.change(screen.getByLabelText("Quantity for Milk"), {
    target: { value: "3" },
  });
  expect(screen.getByText("Updated total: Rs. 75.00")).toBeTruthy();
  const update = jest.fn();
  runTransaction.mockImplementationOnce((db, fn) =>
    fn({
      get: jest
        .fn()
        .mockResolvedValueOnce({
          data: () => ({ items: [{ id: "receipt123", billQuantity: 2 }] }),
        })
        .mockResolvedValueOnce({ data: () => ({ quantity: 10 }) }),
      update,
    }),
  );
  fireEvent.click(screen.getByText("Save changes"));
  await screen.findByText(/Updated bill #receipt123/);
  expect(update).toHaveBeenCalledWith(expect.anything(), { quantity: 9 });
  expect(update).toHaveBeenCalledWith(
    expect.anything(),
    expect.objectContaining({ totalAmount: 75, revision: 1 }),
  );
});

test("Dairy Milk can move from five to four or six before saving", () => {
  render(
    <BillEditor
      bill={{
        id: "sale",
        totalAmount: 325,
        items: [
          { id: "milk", name: "Dairy Milk", billQuantity: 5, price: 50 },
          { id: "water", name: "Water", billQuantity: 1, price: 20 },
          { id: "butter", name: "Butter", billQuantity: 1, price: 55 },
        ],
      }}
    />,
  );
  fireEvent.click(screen.getByLabelText("Decrease Dairy Milk"));
  expect(screen.getByLabelText("Quantity for Dairy Milk").value).toBe("4");
  expect(screen.getByText("Updated total: Rs. 275.00")).toBeTruthy();
  fireEvent.click(screen.getByLabelText("Increase Dairy Milk"));
  fireEvent.click(screen.getByLabelText("Increase Dairy Milk"));
  expect(screen.getByLabelText("Quantity for Dairy Milk").value).toBe("6");
  expect(screen.getByText("Updated total: Rs. 375.00")).toBeTruthy();
  expect(runTransaction).not.toHaveBeenCalled();
});

test("mobile lookup, scanner Enter, quantity and next product focus", () => {
  render(<Billing />);
  const mobile = screen.getByLabelText(/Mobile number/);
  const name = screen.getByLabelText(/Name/);
  const search = screen.getByPlaceholderText(/Search name/);
  fireEvent.change(mobile, { target: { value: "9876543210" } });
  expect(name.value).toBe("Sam");
  fireEvent.change(mobile, { target: { value: "12345" } });
  expect(name.value).toBe("");
  fireEvent.change(search, { target: { value: "00123" } });
  fireEvent.keyDown(search, { key: "Enter" });
  const qty = screen.getByLabelText("Quantity to add");
  expect(document.activeElement).toBe(qty);
  fireEvent.change(qty, { target: { value: "3" } });
  fireEvent.submit(qty.closest("form"));
  expect(document.activeElement).toBe(search);
  expect(screen.getByText("Total Amount: Rs. 75")).toBeTruthy();
  expect(screen.getByText("Generate Bill").disabled).toBe(true);
  fireEvent.change(mobile, { target: { value: "1234567890" } });
  expect(screen.getByText("Generate Bill").disabled).toBe(false);
});
