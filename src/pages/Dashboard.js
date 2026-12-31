import { useState, useEffect } from "react";

import { collection, onSnapshot } from "firebase/firestore";

import {
  PieChart,
  Legend,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import { db } from "../firebase/firebase";

function Dashboard() {
  const [products, setProducts] = useState([]);

  const [bills, setBills] = useState([]);

  useEffect(() => {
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

    const unsubscribeBills = onSnapshot(collection(db, "bills"), (snapshot) => {
      const billsList = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      setBills(
        billsList.sort(
          (a, b) =>
            (b.createdAt?.toMillis() || 0) - (a.createdAt?.toMillis() || 0),
        ),
      );
    });

    return () => {
      unsubscribeProducts();

      unsubscribeBills();
    };
  }, []);

  const lowStockProducts = products.filter((product) => product.quantity < 5);

  const totalRevenue = bills.reduce(
    (total, bill) => total + bill.totalAmount,
    0,
  );

  const totalBills = bills.length;

  const chartData = [
    {
      name: "Available",
      value: products.length - lowStockProducts.length,
    },
    {
      name: "Low Stock",
      value: lowStockProducts.length,
    },
  ];

  const COLORS = ["#22c55e", "#ef4444"];

  // Top Selling Products

  const productSales = Object.create(null);

  bills.forEach((bill) => {
    bill.items?.forEach((item) => {
      if (productSales[item.name]) {
        productSales[item.name] += item.billQuantity;
      } else {
        productSales[item.name] = item.billQuantity;
      }
    });
  });

  const topProducts = Object.entries(productSales)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  return (
    <>
      <h1>Dashboard</h1>

      <div className="dashboard-cards">
        <div className="card">
          <h3>Total Products</h3>

          <p>{products.length}</p>
        </div>

        <div className="card">
          <h3>Low Stock</h3>

          <p>{lowStockProducts.length}</p>
        </div>

        <div className="card">
          <h3>Total Bills</h3>

          <p>{totalBills}</p>
        </div>

        <div className="card">
          <h3>Revenue</h3>

          <p>₹{totalRevenue}</p>
        </div>
      </div>

      {/* Chart Section */}

      <div className="chart">
        <h2>Stock levels</h2>

        <ResponsiveContainer width="100%" height="85%">
          <PieChart>
            <Legend />

            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              innerRadius="48%"
              outerRadius="74%"
              dataKey="value"
              label
            >
              {chartData.map((entry, index) => (
                <Cell key={index} fill={COLORS[index]} />
              ))}
            </Pie>

            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Recent Transactions */}

      <div
        style={{
          marginTop: "40px",
        }}
      >
        <h2>Recent Transactions</h2>

        <table>
          <thead>
            <tr>
              <th>Customer</th>

              <th>Amount</th>

              <th>Date</th>
            </tr>
          </thead>

          <tbody>
            {bills.slice(0, 5).map((bill) => (
              <tr key={bill.id}>
                <td>{bill.customerName || "Customer"}</td>

                <td>₹{bill.totalAmount}</td>

                <td>{bill.createdAt?.toDate().toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Top Selling Products */}

      <div
        style={{
          marginTop: "40px",
        }}
      >
        <h2>Top Selling Products</h2>

        <table>
          <thead>
            <tr>
              <th>Product</th>

              <th>Quantity Sold</th>
            </tr>
          </thead>

          <tbody>
            {topProducts.map(([name, qty], index) => (
              <tr key={index}>
                <td>{name}</td>

                <td>{qty}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
export default Dashboard;
