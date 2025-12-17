// React core & hooks
import React, { useState } from "react";

// React Router for navigation & links
import { Link, useNavigate } from "react-router-dom";

// Firebase authentication
import { auth } from "../services/firebase";
import { signOut } from "firebase/auth";

// Navbar styles
import "./navbar.css";

export default function Navbar() {
  // State to control mobile hamburger menu open/close
  const [menuOpen, setMenuOpen] = useState(false);

  // Hook to programmatically navigate between routes
  const navigate = useNavigate();

  /**
   * Handles user logout
   * - Signs out from Firebase
   * - Redirects user to login page
   */
  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate("/login");
    } catch (err) {
      console.error("Logout error", err);
    }
  };

  // Get the currently logged-in user (null if not logged in)
  const user = auth.currentUser;

  return (
    <header className="nav">
      <div className="nav-inner">

        {/* Logo / Brand Name */}
        <Link to="/" className="brand">
          SportsBuddy
        </Link>

        {/* Hamburger Menu (visible on mobile) */}
        <div
          className={`hamburger ${menuOpen ? "open" : ""}`}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <span></span>
          <span></span>
          <span></span>
        </div>

        {/* Navigation Links */}
        <nav className={`nav-links ${menuOpen ? "show" : ""}`}>
          
          {/* Common Links */}
          <Link to="/" onClick={() => setMenuOpen(false)}>
            Home
          </Link>

          <Link to="/dashboard" onClick={() => setMenuOpen(false)}>
            Dashboard
          </Link>

          {/* Add Event Button */}
          <Link
            to="/add-event"
            className="button"
            onClick={() => setMenuOpen(false)}
          >
            Add Event
          </Link>

          {/* Links visible only when user is logged in */}
          {user ? (
            <>
              {/* Friends Page */}
              <Link to="/friends" onClick={() => setMenuOpen(false)}>
                Friends
              </Link>

              {/* Profile Page (dynamic user ID) */}
              <Link
                to={`/profile/${user.uid}`}
                onClick={() => setMenuOpen(false)}
              >
                Profile
              </Link>

              {/* Logout Button */}
              <button
                onClick={() => {
                  handleLogout();
                  setMenuOpen(false);
                }}
                className="btn-ghost"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              {/* Links visible only when user is NOT logged in */}
              <Link to="/login" onClick={() => setMenuOpen(false)}>
                Login
              </Link>

              <Link
                to="/register"
                className="button button-primary"
                onClick={() => setMenuOpen(false)}
              >
                Register
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
