// src/pages/Friends.jsx

// React hooks
import React, { useEffect, useState } from "react";

// Firebase services
import { db, auth } from "../services/firebase";

// Firestore helpers
import {
  collection,
  getDocs,
  query,
  where,
  doc,
  getDoc,
} from "firebase/firestore";

// Router
import { Link } from "react-router-dom";

// Custom service to send buddy requests
import { sendBuddyRequest } from "../services/buddyService";

// Alerts
import Swal from "sweetalert2";

// Styles
import "./Friends.css";

export default function Friends() {
  // --------------------------------------------------
  // Component state
  // --------------------------------------------------
  const [users, setUsers] = useState([]);                 // All users except current user
  const [currentUserData, setCurrentUserData] = useState(null); // Logged-in user's profile data
  const [searchTerm, setSearchTerm] = useState("");       // Search input
  const [loading, setLoading] = useState(true);           // Loading state

  // Current authenticated user
  const currentUser = auth.currentUser;

  // --------------------------------------------------
  // Fetch users and current user data
  // --------------------------------------------------
  useEffect(() => {
    const fetchUsers = async () => {
      if (!currentUser) {
        setLoading(false);
        return;
      }

      try {
        // Fetch all users except the current user
        const usersRef = collection(db, "users");
        const q = query(usersRef, where("__name__", "!=", currentUser.uid));
        const snapshot = await getDocs(q);

        setUsers(snapshot.docs.map((d) => ({
          id: d.id,
          ...d.data(),
        })));

        // Fetch logged-in user's own document
        const selfRef = doc(db, "users", currentUser.uid);
        const selfSnap = await getDoc(selfRef);

        if (selfSnap.exists()) {
          setCurrentUserData(selfSnap.data());
        }
      } catch (err) {
        console.error("Error fetching users:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, [currentUser]);

  // --------------------------------------------------
  // Send buddy request handler
  // --------------------------------------------------
  const handleSendRequest = async (otherUserId) => {
    if (!currentUser) return;

    try {
      // Call reusable service to send buddy request
      await sendBuddyRequest(currentUser.uid, otherUserId);

      // Refresh current user data to update UI instantly
      const ref = doc(db, "users", currentUser.uid);
      const snap = await getDoc(ref);
      if (snap.exists()) {
        setCurrentUserData(snap.data());
      }

      // Success alert
      Swal.fire({
        title: "Request Sent!",
        text: "Your buddy request has been delivered 🔥",
        icon: "success",
        background: "#1a1c2c",
        color: "#fff",
        iconColor: "#b26bff",
        confirmButtonColor: "#8A2BE2",
        confirmButtonText: "Great!",
        customClass: {
          popup: "swal-popup-custom",
          title: "swal-title-custom",
          confirmButton: "swal-button-custom",
        },
      });
    } catch (error) {
      console.error("Error sending request:", error);

      Swal.fire({
        title: "Oops!",
        text: "Failed to send request. Try again.",
        icon: "error",
        confirmButtonColor: "#8A2BE2",
      });
    }
  };

  // --------------------------------------------------
  // Filter users by search input
  // --------------------------------------------------
  const filteredUsers = users.filter((u) =>
    u.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // --------------------------------------------------
  // Determine button state for each user
  // --------------------------------------------------
  const getButtonState = (uid) => {
    // Already friends
    if (currentUserData?.friends?.includes(uid)) {
      return (
        <button className="btn disabled" disabled>
          Buddies
        </button>
      );
    }

    // Request already sent
    if (currentUserData?.friendRequestsSent?.includes(uid)) {
      return (
        <button className="btn disabled" disabled>
          Request Sent
        </button>
      );
    }

    // Can send request
    return (
      <button
        className="btn primary"
        onClick={() => handleSendRequest(uid)}
      >
        Send Request
      </button>
    );
  };

  // --------------------------------------------------
  // Loading state
  // --------------------------------------------------
  if (loading) {
    return <p className="loading-text">Finding players...</p>;
  }

  // --------------------------------------------------
  // UI
  // --------------------------------------------------
  return (
    <div className="friends-container">
      {/* Header */}
      <div className="friends-header">
        <h1>Find Your Sports Buddy</h1>
        <p>Connect with other players in the community.</p>

        {/* Search bar */}
        <div className="search-bar">
          <input
            type="text"
            placeholder="Search by name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Users grid */}
      <div className="user-grid">
        {filteredUsers.length > 0 ? (
          filteredUsers.map((user) => (
            <div key={user.id} className="user-card">
              <img
                src={user.profilePic || "/default-avatar.png"}
                alt={user.name}
                className="user-card-avatar"
              />

              <h3 className="user-card-name">{user.name}</h3>
              <p className="user-card-info">
                {user.sport || user.city}
              </p>

              {/* Action buttons */}
              <div className="user-card-actions">
                <Link
                  to={`/user/${user.id}`}
                  className="btn secondary"
                >
                  View Profile
                </Link>
                {getButtonState(user.id)}
              </div>
            </div>
          ))
        ) : (
          <p className="empty-state">No users found.</p>
        )}
      </div>
    </div>
  );
}
