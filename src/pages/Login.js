import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  updateProfile,
} from "firebase/auth";
import {
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  User,
  CircleCheck,
  TrendingUp,
} from "lucide-react";
import { auth } from "../firebase/firebase";
import Brand from "../components/Brand";
import Parcels from "../components/Parcels";
import "../styles/Login.css";

export default function Login() {
  const navigate = useNavigate();
  const [mode, setMode] = useState("login");
  const [visible, show] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const signup = mode === "signup",
    reset = mode === "reset";
  function switchTo(next) {
    setMode(next);
    setMessage("");
    show(false);
  }
  async function submit(e) {
    e.preventDefault();
    const { name, email, password, confirm } = Object.fromEntries(
      new FormData(e.currentTarget),
    );
    if (signup && password !== confirm)
      return setMessage("Passwords do not match.");
    setBusy(true);
    setMessage("");
    try {
      if (reset) {
        await sendPasswordResetEmail(auth, email.trim());
        setMessage("Check your inbox for a password reset link.");
        return;
      }
      if (signup) {
        const { user } = await createUserWithEmailAndPassword(
          auth,
          email.trim(),
          password,
        );
        await updateProfile(user, { displayName: name.trim() });
      } else await signInWithEmailAndPassword(auth, email.trim(), password);
      navigate("/dashboard");
    } catch (error) {
      setMessage(
        error.code === "auth/invalid-credential"
          ? "Check your email and password."
          : error.message.replace("Firebase: ", ""),
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="login">
      <section className="hero">
        <Brand />
        <div className="art">
          <Parcels />
          <span className="tag">
            <CircleCheck />
            In stock
          </span>
          <span className="tag sales">
            <TrendingUp />
            Sales
          </span>
        </div>
        <div className="caption">
          <h1>Inventory, simplified.</h1>
          <p>
            Track stock, manage products and handle billing
            <br /> from one workspace.
          </p>
        </div>
      </section>
      <section className="access">
        <form onSubmit={submit}>
          <Brand />
          <h1>
            {signup
              ? "Create account"
              : reset
                ? "Reset password"
                : "Welcome back"}
          </h1>
          <p>
            {signup
              ? "Set up your Stockwise account."
              : reset
                ? "Enter your email to get a reset link."
                : "Sign in to manage your inventory."}
          </p>
          {signup && (
            <label>
              Full name
              <div>
                <User />
                <input
                  required
                  name="name"
                  autoComplete="name"
                  placeholder="Your name"
                />
              </div>
            </label>
          )}
          <label>
            Email address
            <div>
              <Mail />
              <input
                type="email"
                required
                name="email"
                autoComplete="email"
                placeholder="you@example.com"
              />
            </div>
          </label>
          {!reset && (
            <>
              <label htmlFor="password">Password</label>
              <div className="password">
                <LockKeyhole />
                <input
                  id="password"
                  name="password"
                  required
                  minLength={signup ? 6 : undefined}
                  autoComplete={signup ? "new-password" : "current-password"}
                  type={visible ? "text" : "password"}
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  aria-label={visible ? "Hide password" : "Show password"}
                  onClick={() => show(!visible)}
                >
                  {visible ? <EyeOff /> : <Eye />}
                </button>
              </div>
              {signup ? (
                <label>
                  Confirm password
                  <div>
                    <LockKeyhole />
                    <input
                      required
                      name="confirm"
                      type="password"
                      autoComplete="new-password"
                      placeholder="Repeat your password"
                    />
                  </div>
                </label>
              ) : (
                <button
                  disabled={busy}
                  type="button"
                  className="forgot"
                  onClick={() => switchTo("reset")}
                >
                  Forgot password?
                </button>
              )}
            </>
          )}
          {message && <p role="status">{message}</p>}
          <button disabled={busy} type="submit">
            {busy
              ? "Please wait…"
              : signup
                ? "Create account"
                : reset
                  ? "Send reset link"
                  : "Sign in"}{" "}
            <ArrowRight size={19} />
          </button>
          <footer>
            {signup
              ? "Already have an account? "
              : reset
                ? ""
                : "New to Stockwise? "}
            <button
              disabled={busy}
              type="button"
              onClick={() => switchTo(mode === "login" ? "signup" : "login")}
            >
              {mode === "login" ? "Create an account" : "Back to sign in"}
            </button>
          </footer>
        </form>
      </section>
    </main>
  );
}
