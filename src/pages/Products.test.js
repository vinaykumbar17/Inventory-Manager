import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { addDoc } from "firebase/firestore";
import Products from "./Products";

jest.mock("../firebase/firebase", () => ({ db: {} }));
jest.mock("firebase/firestore", () => ({
  collection: () => "products",
  onSnapshot: (_, receive) => {
    receive({
      docs: [
        {
          id: "1",
          data: () => ({
            name: "Apple",
            quantity: 3,
            price: 10,
            category: "Grocery",
          }),
        },
      ],
    });
    return () => {};
  },
  addDoc: jest.fn(),
}));

test("category filter works and automatic preview stays out of Firestore", async () => {
  render(<Products />);
  const change = (label, value) =>
    fireEvent.change(screen.getByLabelText(label), { target: { value } });
  expect(screen.getByText("Apple")).toBeTruthy();
  change("Filter category", "Dairy");
  expect(screen.queryByText("Apple")).toBeNull();
  fireEvent.click(screen.getByText("Add product"));
  change("Product name", "Amul Milk");
  change("Category", "Dairy");
  change("Quantity", "0");
  change(/Unit price/, "12.50");
  expect(screen.getByAltText("Amul Milk").src).toContain("/milk/");
  fireEvent.click(screen.getByText("Save product"));
  await waitFor(() =>
    expect(addDoc).toHaveBeenCalledWith("products", {
      name: "Amul Milk",
      quantity: 0,
      price: 12.5,
      category: "Dairy",
      createdAt: expect.any(Date),
    }),
  );
});
