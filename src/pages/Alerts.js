import ProductTable from "../components/ProductTable";
import { useState, useEffect } from "react";

import { collection, onSnapshot } from "firebase/firestore";

import { db } from "../firebase/firebase";

function Alerts() {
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

  const lowStockProducts = products.filter((product) => product.quantity < 5);

  return (
    <>
      <h1>Low Stock Alerts</h1>

      {lowStockProducts.length === 0 ? (
        <h3>✅ No low stock alerts</h3>
      ) : (
        <ProductTable products={lowStockProducts} />
      )}
    </>
  );
}
export default Alerts;
