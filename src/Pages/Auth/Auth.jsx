import React, { useState, useContext } from "react";
import styles from "./SignUp.module.css";
import { Link, useNavigate, useLocation } from "react-router-dom";
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
} from "firebase/auth";
import { auth } from "../../utils/firebase";
import { DataContext } from "../../components/DataProvider/DataProvider";
import { Type } from "../../utils/action.type";
export default function Auth() {
  const [email, setEmail] = useState(""),
    [password, setPassword] = useState(""),
    [error, setError] = useState(""),
    [loading, setLoading] = useState(false);
  const [, dispatch] = useContext(DataContext);
  const navigate = useNavigate(),
    location = useLocation();
  async function submit(e) {
    e.preventDefault();
    const register = e.nativeEvent.submitter?.value === "register";
    if (!auth || loading) return;
    setLoading(true);
    setError("");
    try {
      const result = await (
        register ? createUserWithEmailAndPassword : signInWithEmailAndPassword
      )(auth, email, password);
      dispatch({ type: Type.SET_USER, user: result.user });
      navigate(location.state?.redirect || "/");
    } catch (err) {
      const messages = {
        "auth/email-already-in-use":
          "Unable to register with this email. Try signing in.",
        "auth/weak-password": "Choose a stronger password.",
        "auth/invalid-email": "Enter a valid email address.",
        "auth/invalid-credential": "Check your email and password.",
        "auth/network-request-failed":
          "Check your internet connection and try again.",
        "auth/too-many-requests": "Too many attempts. Please try again later.",
      };

      setError(
        messages[err.code] ||
          "Unable to complete your request. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }
  return (
    <main className={styles.login}>
      <div className={styles.intro}>
        <Link to="/" className={styles.brand}>
          gulit<span>.</span>
        </Link>
        <h1>Good to see you.</h1>
        <p>Discover your next favourite find.</p>
        <Link to="/" className={styles.back}>
          ← Back to shop
        </Link>
      </div>
      <section className={styles.login_container}>
        <h2>Sign in or create an account</h2>
        <p className={styles.notice}>
          Gulit is a portfolio demo. Use a dedicated test account, not your
          usual credentials.
        </p>
        {location.state?.msg && <p role="status">{location.state.msg}</p>}
        {!auth && (
          <p role="status" className={styles.notice}>
            Account services are unavailable in this preview.
          </p>
        )}
        <form onSubmit={submit}>
          <label htmlFor="email">Email address</label>
          <input
            id="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            type="email"
            autoComplete="email"
            required
          />
          <label htmlFor="password">Password</label>
          <input
            id="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            type="password"
            autoComplete="current-password"
            required
          />
          {error && (
            <p role="alert" className={styles.error}>
              {error}
            </p>
          )}
          <button
            className={styles.login_signInButton}
            type="submit"
            value="signin"
            disabled={!auth || loading}
          >
            {loading ? "Please wait…" : "Sign in"}
          </button>
          <button
            className={styles.login_registerButton}
            type="submit"
            value="register"
            disabled={!auth || loading}
          >
            Create a Gulit account
          </button>
        </form>
      </section>
    </main>
  );
}
