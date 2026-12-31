import { validPhone, normalizedPhone } from "../firebase/saveBill";
import DatabaseError from "../components/DatabaseError";
import useRecords from "../firebase/useRecords";
import { useState } from "react";

import { collection, addDoc, deleteDoc, doc } from "firebase/firestore";

import { db } from "../firebase/firebase";

function Customers() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");

  const {
    records: customers,
    error,
    report,
    retry,
    readError,
  } = useRecords("customers");
  const [status, setStatus] = useState("");

  const [busy, setBusy] = useState(false);
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!name.trim() || !phone.trim()) {
      alert("Please fill all fields");

      return;
    }

    const mobile = normalizedPhone(phone);
    if (!validPhone(mobile))
      return report("Invalid mobile", { message: "Enter exactly 10 digits." });
    if (customers.some((c) => normalizedPhone(c.phone) === mobile))
      return report("Customer already exists", {
        message: "This mobile number is already saved.",
      });
    setBusy(true);
    report();
    setStatus("");
    try {
      await addDoc(collection(db, "customers"), {
        name: name.trim(),
        phone: mobile,
        createdAt: new Date(),
      });

      setStatus("Customer saved.");

      setName("");
      setPhone("");
    } catch (error) {
      report("Customer was not saved", error);
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm("Delete this customer?");

    if (!confirmDelete) return;
    report();
    setStatus("");

    try {
      await deleteDoc(doc(db, "customers", id));

      setStatus("Customer deleted.");
    } catch (error) {
      report("Customer was not deleted", error);
    }
  };

  return (
    <>
      <h1>Customers</h1>

      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Customer Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <br />
        <br />

        <input
          type="tel"
          inputMode="numeric"
          placeholder="Phone Number"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />

        <br />
        <br />

        <button disabled={busy} type="submit">
          {busy ? "Saving..." : "Add Customer"}
        </button>
      </form>
      <DatabaseError error={error} retry={retry} />
      <p role="status">{status}</p>

      <hr />

      <h2>Customer List</h2>

      {!readError && (
        <table>
          <thead>
            <tr>
              <th>Name</th>

              <th>Phone</th>

              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {customers.map((customer) => (
              <tr key={customer.id}>
                <td>{customer.name}</td>

                <td>{customer.phone}</td>

                <td>
                  <button onClick={() => handleDelete(customer.id)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}
export default Customers;
