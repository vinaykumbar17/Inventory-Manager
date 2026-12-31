import { render, screen, fireEvent } from "@testing-library/react";
import { addDoc, onSnapshot } from "firebase/firestore";
import Customers from "./Customers";
jest.mock("../firebase/firebase", () => ({
  db: {},
  auth: { currentUser: { uid: "testOwner" } },
}));
jest.mock("firebase/firestore", () => ({
  collection: () => "customers",
  onSnapshot: jest.fn(),
  addDoc: jest.fn(),
}));
test("denied saves keep the draft, allow reconnecting and retrying", async () => {
  const denied = { code: "permission-denied" };
  onSnapshot
    .mockImplementationOnce((ref, next, fail) => fail(denied))
    .mockImplementation((ref, next) => next({ docs: [] }));
  addDoc.mockRejectedValueOnce(denied).mockResolvedValueOnce({});
  render(<Customers />);
  expect(screen.getByRole("alert").textContent).toMatch(
    /Could not load customers/,
  );
  expect(screen.getByText(/request.auth.uid/).textContent).toContain(
    "testOwner",
  );
  const input = screen.getByPlaceholderText("Customer Name");
  fireEvent.change(input, { target: { value: "Test customer" } });
  fireEvent.change(screen.getByPlaceholderText("Phone Number"), {
    target: { value: "1234567890" },
  });
  fireEvent.click(screen.getByText("Add Customer"));
  await screen.findByText(/Customer was not saved/);
  expect(input.value).toBe("Test customer");
  fireEvent.click(screen.getByText("Retry loading"));
  expect(screen.queryByRole("alert")).toBeNull();
  fireEvent.click(screen.getByText("Add Customer"));
  await screen.findByText("Customer saved.");
  expect(input.value).toBe("");
  expect(addDoc).toHaveBeenCalledTimes(2);
});
