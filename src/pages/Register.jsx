// src/pages/Register.jsx

// React hooks
import React, { useState } from "react";

// Firebase Authentication methods
import {
  createUserWithEmailAndPassword,
  updateProfile,
} from "firebase/auth";

// Firebase config (auth, database & timestamp helper)
import { auth, db, timestamp } from "../services/firebase";

// Firestore methods
import { doc, setDoc } from "firebase/firestore";

// Router navigation
import { useNavigate } from "react-router-dom";

// Styles
import "./Register.css";

// --------------------------------------------------
// Register Page Component
// --------------------------------------------------
export default function Register() {
  // Form state to store user inputs
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    city: "",
    area: "",
  });

  // Loading state for submit button
  const [loading, setLoading] = useState(false);

  // Router navigation
  const navigate = useNavigate();

  // --------------------------------------------------
  // Handle input changes for all fields
  // --------------------------------------------------
  const handleChange = (e) =>
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));

  // --------------------------------------------------
  // Handle user registration
  // --------------------------------------------------
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // --------------------------------------
      // 1. Create user with Firebase Auth
      // --------------------------------------
      const userCred = await createUserWithEmailAndPassword(
        auth,
        form.email,
        form.password
      );

      // --------------------------------------
      // 2. Update display name in Auth profile
      // --------------------------------------
      await updateProfile(userCred.user, {
        displayName: form.name,
      });

      // --------------------------------------
      // 3. Create Firestore user document
      // --------------------------------------
      // This document stores additional profile
      // and buddy system related information
      await setDoc(doc(db, "users", userCred.user.uid), {
        uid: userCred.user.uid,
        name: form.name,
        email: form.email,
        city: form.city,
        area: form.area,

        // Optional profile fields
        bio: "",
        sport: "",
        profilePic: "",

        // Buddy system fields
        friends: [],
        friendRequestsSent: [],
        friendRequestsReceived: [],

        // Additional / legacy fields
        sportsInterests: [],
        skillLevel: "",
        role: "user",

        // Timestamp for record tracking
        createdAt: timestamp(),
      });

      // --------------------------------------
      // 4. Navigate to dashboard after success
      // --------------------------------------
      navigate("/dashboard");
    } catch (err) {
      console.error("Register error", err);
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-page-container">
      <form
        className="register-form-card animate-card"
        onSubmit={handleSubmit}
      >
        <h2>Join the Game</h2>
        <p className="subtitle">
          Create your account to connect with athletes near you.
        </p>

        {/* Full Name */}
        <div className="input-group animate-form-element">
          <input
            id="name"
            required
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder=" "
          />
          <label htmlFor="name">👤 Full Name</label>
        </div>

        {/* Email */}
        <div className="input-group animate-form-element">
          <input
            id="email"
            required
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            placeholder=" "
          />
          <label htmlFor="email">✉️ Email</label>
        </div>

        {/* Password */}
        <div className="input-group animate-form-element">
          <input
            id="password"
            required
            type="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            placeholder=" "
          />
          <label htmlFor="password">🔒 Password</label>
        </div>

        {/* Location Fields */}
        <div className="form-row animate-form-element">
          <div className="input-group">
            <input
              id="city"
              name="city"
              value={form.city}
              onChange={handleChange}
              placeholder=" "
            />
            <label htmlFor="city">🏙️ City</label>
          </div>

          <div className="input-group">
            <input
              id="area"
              name="area"
              value={form.area}
              onChange={handleChange}
              placeholder=" "
            />
            <label htmlFor="area">📍 Area</label>
          </div>
        </div>

        {/* Submit Button */}
        <button
          className="register-button animate-form-element"
          disabled={loading}
        >
          {loading ? "Creating Account..." : "Create Account"}
        </button>
      </form>
    </div>
  );
}
