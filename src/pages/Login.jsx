// src/pages/Login.jsx

// React hooks
import React, { useState } from "react";

// Firebase authentication methods
import {
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
} from "firebase/auth";

// Firebase config (auth + firestore)
import { auth, db } from "../services/firebase";

// Firestore helpers to fetch user role
import { doc, getDoc } from "firebase/firestore";

// Navigation
import { useNavigate } from "react-router-dom";

// Styles
import "./Login.css";

// --------------------------------------------------
// External asset URLs
// --------------------------------------------------

// Social media icons
const googleIconUrl =
  "https://upload.wikimedia.org/wikipedia/commons/c/c1/Google_%22G%22_logo.svg";
const facebookIconUrl =
  "https://upload.wikimedia.org/wikipedia/commons/b/b8/2021_Facebook_icon.svg";

// Right-side illustration image
const loginImageUrl =
  "https://plus.unsplash.com/premium_photo-1685366445883-709973744248?w=600&auto=format&fit=crop&q=60";

// --------------------------------------------------
// Login Component
// --------------------------------------------------
export default function Login() {
  // Form state for controlled inputs
  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  // Loading state to disable button and show feedback
  const [loading, setLoading] = useState(false);

  // Router navigation hook
  const navigate = useNavigate();

  // --------------------------------------------------
  // Handle input changes (controlled inputs)
  // --------------------------------------------------
  const handleChange = (e) =>
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));

  // --------------------------------------------------
  // Check user role from Firestore
  // and redirect accordingly
  // --------------------------------------------------
  const checkRoleAndNavigate = async (user) => {
    if (!user) return;

    // Reference to the user's document
    const userDocRef = doc(db, "users", user.uid);

    // Fetch user document
    const userDoc = await getDoc(userDocRef);

    // If admin → admin dashboard
    // Else → user dashboard
    if (userDoc.exists() && userDoc.data().role === "admin") {
      navigate("/admin");
    } else {
      navigate("/dashboard");
    }
  };

  // --------------------------------------------------
  // Google Sign-In Handler
  // --------------------------------------------------
  const handleGoogleSignIn = async () => {
    const provider = new GoogleAuthProvider();

    try {
      // Sign in using Google popup
      const result = await signInWithPopup(auth, provider);

      // Navigate based on role
      await checkRoleAndNavigate(result.user);
    } catch (error) {
      console.error("Google Sign-In Error", error);
      alert(error.message);
    }
  };

  // --------------------------------------------------
  // Email & Password Login Handler
  // --------------------------------------------------
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Authenticate user
      const userCredential = await signInWithEmailAndPassword(
        auth,
        form.email,
        form.password
      );

      // Navigate based on role
      await checkRoleAndNavigate(userCredential.user);
    } catch (err) {
      console.error("Login error", err);
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page-wrapper">
      <div className="login-card">
        {/* ======================================
            LEFT SECTION — LOGIN FORM
        ====================================== */}
        <div className="form-section">
          <h2>Log In</h2>
          <p className="subtitle">
            Welcome back! Please enter your details.
          </p>

          <form onSubmit={handleSubmit}>
            {/* Email Input */}
            <div className="input-group">
              <input
                id="email"
                type="email"
                name="email"
                required
                className="form-input"
                value={form.email}
                onChange={handleChange}
                placeholder=" "
              />
              <label htmlFor="email" className="form-label">
                Email
              </label>
            </div>

            {/* Password Input */}
            <div className="input-group">
              <input
                id="password"
                type="password"
                name="password"
                required
                className="form-input"
                value={form.password}
                onChange={handleChange}
                placeholder=" "
              />
              <label htmlFor="password" className="form-label">
                Password
              </label>
            </div>

            {/* Forgot Password Link */}
            <a href="/forgot-password" className="forgot-password">
              forgot password?
            </a>

            {/* Submit Button */}
            <button
              className="login-btn"
              type="submit"
              disabled={loading}
            >
              {loading ? "Logging in..." : "Log In"}
            </button>
          </form>

          {/* Divider */}
          <div className="divider">Or Continue With</div>

          {/* Social Login Buttons */}
          <div className="social-login-buttons">
            <button
              className="social-btn"
              onClick={handleGoogleSignIn}
            >
              <img src={googleIconUrl} alt="Google" />
              Google
            </button>

            <button
              className="social-btn"
              onClick={() =>
                alert("Facebook login not set up.")
              }
            >
              <img src={facebookIconUrl} alt="Facebook" />
              Facebook
            </button>
          </div>

          {/* Signup Link */}
          <p className="signup-text">
            Don’t have an account?{" "}
            <a href="/register">Sign up</a>
          </p>
        </div>

        {/* ======================================
            RIGHT SECTION — IMAGE
        ====================================== */}
        <div className="image-section">
          <img
            src={loginImageUrl}
            alt="Woman exercising"
          />
        </div>
      </div>
    </div>
  );
}
