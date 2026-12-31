import { salesByPeriod } from "../sales";
import { useState, useEffect } from "react";

import { collection, onSnapshot } from "firebase/firestore";

import {
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

import { db } from "../firebase/firebase";

function Reports() {
  const [bills, setBills] = useState([]);
  const [products, setProducts] = useState([]);

  useEffect(() => {
    const unsubscribeBills = onSnapshot(collection(db, "bills"), (snapshot) => {
      const billsList = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      setBills(billsList);
    });

    const unsubscribeProducts = onSnapshot(
      collection(db, "products"),
      (snapshot) => {
        const productList = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));

        setProducts(productList);
      },
    );

    return () => {
      unsubscribeBills();
      unsubscribeProducts();
    };
  }, []);

  const totalRevenue = bills.reduce(
    (total, bill) => total + bill.totalAmount,
    0,
  );

  const totalBills = bills.length;

  const soldProducts = bills.reduce(
    (total, bill) =>
      total +
      (bill.items || []).reduce((sum, item) => sum + item.billQuantity, 0),
    0,
  );

  const unsoldProducts = products.reduce(
    (total, product) => total + product.quantity,
    0,
  );

  const dailyRevenueData = salesByPeriod(bills, "day");
  const monthlyData = salesByPeriod(bills, "month");
  return (
    <>
      <h1>Analytics Reports</h1>

      <div className="dashboard-cards">
        <div className="card">
          <h3>Total Revenue</h3>
          <p>₹{totalRevenue}</p>
        </div>

        <div className="card">
          <h3>Total Bills</h3>
          <p>{totalBills}</p>
        </div>

        <div className="card">
          <h3>Sold Products</h3>
          <p>{soldProducts}</p>
        </div>

        <div className="card">
          <h3>Unsold Stock</h3>
          <p>{unsoldProducts}</p>
        </div>
      </div>

      <div
        style={{
          background: "var(--card-bg)",
          padding: "20px",
          borderRadius: "10px",
          marginBottom: "30px",
          height: "400px",
        }}
      >
        <h2>Daily Revenue Analytics</h2>

        <ResponsiveContainer width="100%" height="85%">
          <AreaChart data={dailyRevenueData}>
            <CartesianGrid strokeDasharray="3 3" />

            <XAxis dataKey="day" />

            <YAxis />

            <Tooltip />

            <Area
              type="monotone"
              dataKey="revenue"
              stroke="#38bdf8"
              fill="#38bdf8"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div
        style={{
          background: "var(--card-bg)",
          padding: "20px",
          borderRadius: "10px",
          height: "450px",
        }}
      >
        <h2>Monthly Sales Analytics</h2>

        <ResponsiveContainer width="100%" height="85%">
          <LineChart data={monthlyData}>
            <CartesianGrid strokeDasharray="3 3" />

            <XAxis dataKey="month" />

            <YAxis />

            <Tooltip />

            <Legend />

            <Line
              type="monotone"
              dataKey="revenue"
              stroke="#38bdf8"
              strokeWidth={3}
            />

            <Line
              type="monotone"
              dataKey="sold"
              stroke="#22c55e"
              strokeWidth={3}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </>
  );
}
export default Reports;
