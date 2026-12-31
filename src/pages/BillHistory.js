import BillEditor from "../components/BillEditor";
import ReceiptActions from "../components/ReceiptActions";
import DatabaseError from "../components/DatabaseError";
import useRecords from "../firebase/useRecords";
import { useState, useEffect } from "react";

import { doc, getDoc } from "firebase/firestore";

import { db } from "../firebase/firebase";

function BillHistory() {
  const { records: bills, error, retry } = useRecords("bills");
  const [settings, setSettings] = useState({});

  const [editing, setEditing] = useState(null);
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    getDoc(doc(db, "settings", "shopSettings"))
      .then((snapshot) => setSettings(snapshot.data() || {}))
      .catch(() => setSettings({}));
  }, []);

  if (editing)
    return (
      <BillEditor
        bill={editing}
        onCancel={() => setEditing(null)}
        onSaved={(bill) => {
          setEditing(null);
          setNotice(
            "Updated bill #" +
              bill.id +
              " for " +
              bill.customerName +
              " - Rs. " +
              bill.totalAmount.toFixed(2),
          );
        }}
      />
    );
  return (
    <>
      <h1>Bill History</h1>
      {notice && <p role="status">{notice}</p>}
      <DatabaseError error={error} retry={retry} />

      <input
        type="text"
        placeholder="Search name or mobile"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <br />
      <br />

      <table>
        <thead>
          <tr>
            <th>Bill ID</th>

            <th>Customer</th>

            <th>Products</th>

            <th>Total Amount</th>

            <th>Date</th>
            <th>Receipt</th>
          </tr>
        </thead>

        <tbody>
          {bills
            .filter((bill) =>
              [bill.customerName, bill.customerPhone]
                .join(" ")
                .toLowerCase()
                .includes(search.trim().toLowerCase()),
            )
            .sort(
              (a, b) =>
                (b.createdAt?.toMillis() || 0) - (a.createdAt?.toMillis() || 0),
            )
            .map((bill) => (
              <tr key={bill.id}>
                <td>{bill.id}</td>

                <td>
                  {bill.customerName}
                  <br />
                  {bill.customerPhone}
                </td>

                <td>
                  {bill.items.map((item, index) => (
                    <div key={index}>
                      {item.name} x {item.billQuantity}
                    </div>
                  ))}
                </td>

                <td>₹{bill.totalAmount}</td>

                <td>{bill.createdAt?.toDate().toLocaleString()}</td>
                <td>
                  <button
                    onClick={() => {
                      setEditing(bill);
                      setNotice("");
                    }}
                  >
                    Edit Bill
                  </button>{" "}
                  <ReceiptActions bill={bill} shopSettings={settings} />
                </td>
              </tr>
            ))}
        </tbody>
      </table>
    </>
  );
}
export default BillHistory;
