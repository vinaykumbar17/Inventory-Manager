import { useState, useEffect } from "react";
import { signOut } from "firebase/auth";
import { auth } from "../firebase/firebase";
import { Moon, Sun, LogOut } from "lucide-react";
export default function Navbar() {
  const [dark, setDark] = useState(() => localStorage.darkMode === "true");
  useEffect(() => {
    document.body.classList.toggle("dark-mode", dark);
    localStorage.darkMode = dark;
    return () => document.body.classList.remove("dark-mode");
  }, [dark]);
  return (
    <header className="navbar">
      <strong>
        {auth.currentUser?.displayName || auth.currentUser?.email}
      </strong>
      <button aria-label="Toggle dark mode" onClick={() => setDark(!dark)}>
        {dark ? <Sun /> : <Moon />}
      </button>
      <button onClick={() => signOut(auth)}>
        <LogOut />
        Sign out
      </button>
    </header>
  );
}
