import DatabaseError from "../components/DatabaseError";
import { useState, useEffect } from "react";

import { doc, setDoc, getDoc } from "firebase/firestore";

import { db } from "../firebase/firebase";

function Settings() {
  const [error, setError] = useState(null);
  const [shopName, setShopName] = useState("");

  const [ownerName, setOwnerName] = useState("");

  const [phone, setPhone] = useState("");

  const [address, setAddress] = useState("");

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const docRef = doc(db, "settings", "shopSettings");

      const docSnap = await getDoc(docRef);

      setError(null);
      if (docSnap.exists()) {
        const data = docSnap.data();

        setShopName(data.shopName || "");

        setOwnerName(data.ownerName || "");

        setPhone(data.phone || "");

        setAddress(data.address || "");
      }
    } catch (error) {
      setError({
        action: "Could not load settings",
        code: error.code,
        message: error.message,
      });
    }
  };

  const saveSettings = async () => {
    try {
      await setDoc(doc(db, "settings", "shopSettings"), {
        shopName,
        ownerName,
        phone,
        address,
      });

      setError(null);
      alert("Settings Saved Successfully");
    } catch (error) {
      setError({
        action: "Settings were not saved",
        code: error.code,
        message: error.message,
      });
    }
  };

  return (
    <>
      <h1>Settings</h1>
      <DatabaseError error={error} retry={fetchSettings} />

      <input
        type="text"
        placeholder="Shop Name"
        value={shopName}
        onChange={(e) => setShopName(e.target.value)}
      />

      <br />
      <br />

      <input
        type="text"
        placeholder="Owner Name"
        value={ownerName}
        onChange={(e) => setOwnerName(e.target.value)}
      />

      <br />
      <br />

      <input
        type="text"
        placeholder="Phone Number"
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
      />

      <br />
      <br />

      <textarea
        placeholder="Shop Address"
        value={address}
        onChange={(e) => setAddress(e.target.value)}
        rows="4"
        cols="40"
      />

      <br />
      <br />

      <button onClick={saveSettings}>Save Settings</button>
    </>
  );
}
export default Settings;
