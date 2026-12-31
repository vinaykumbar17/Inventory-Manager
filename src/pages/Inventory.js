import ProductTable from "../components/ProductTable";
import { useState, useEffect } from "react";

import { collection, onSnapshot } from "firebase/firestore";

import { db } from "../firebase/firebase";

function Inventory() {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, "products"), (snapshot) => {
      const productList = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      setProducts(productList);
    });

    return () => unsubscribe();
  }, []);

  const totalInventoryValue = products.reduce(
    (total, product) => total + product.price * product.quantity,
    0,
  );

  return (
    <>
      <h1>Inventory Management</h1>

      <div className="dashboard-cards">
        <div className="card">
          <h3>Total Products</h3>

          <p>{products.length}</p>
        </div>

        <div className="card">
          <h3>Inventory Value</h3>

          <p>₹{totalInventoryValue}</p>
        </div>
      </div>

      <ProductTable products={products} />
    </>
  );
}
export default Inventory;
