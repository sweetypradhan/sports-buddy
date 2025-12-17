// src/pages/Profile.jsx

// React hooks
import React, { useEffect, useState } from "react";

// Firebase auth & firestore
import { auth, db } from "../services/firebase";
import { doc, getDoc } from "firebase/firestore";

// Routing
import { useNavigate, Link } from "react-router-dom";

// Buddy management service functions
import {
  acceptBuddyRequest,
  rejectBuddyRequest,
  removeBuddy,
} from "../services/buddyService";

// Styles
import "./Profile.css";

// --------------------------------------------------
// Reusable small component for icons in profile info
// --------------------------------------------------
const InfoIcon = ({ children }) => (
  <span className="info-icon">{children}</span>
);

// --------------------------------------------------
// Profile Page Component
// --------------------------------------------------
export default function Profile() {
  // Stores logged-in user's profile data
  const [userData, setUserData] = useState(null);

  // Users who have sent pending buddy requests
  const [pendingUsers, setPendingUsers] = useState([]);

  // Accepted buddies / friends list
  const [friendsList, setFriendsList] = useState([]);

  // Router navigation
  const navigate = useNavigate();

  // Current authenticated user
  const user = auth.currentUser;

  // --------------------------------------------------
  // Fetch profile + related buddy data
  // --------------------------------------------------
  // 1. Fetch current user's profile
  // 2. Fetch profiles of pending requests
  // 3. Fetch profiles of friends
  const fetchProfile = async () => {
    if (!user) return;

    try {
      // Fetch logged-in user's document
      const snap = await getDoc(doc(db, "users", user.uid));
      const data = snap.exists() ? snap.data() : {};
      setUserData(data);

      // --------------------------------------
      // Load pending buddy requests
      // --------------------------------------
      if (data.friendRequestsReceived?.length > 0) {
        const ids = data.friendRequestsReceived;

        // Fetch each requester's profile
        const docs = await Promise.all(
          ids.map((id) => getDoc(doc(db, "users", id)))
        );

        setPendingUsers(
          docs.map((d) => ({ id: d.id, ...(d.data() || {}) }))
        );
      } else {
        setPendingUsers([]);
      }

      // --------------------------------------
      // Load accepted friends/buddies
      // --------------------------------------
      if (data.friends?.length > 0) {
        const ids = data.friends;

        const docs = await Promise.all(
          ids.map((id) => getDoc(doc(db, "users", id)))
        );

        setFriendsList(
          docs.map((d) => ({ id: d.id, ...(d.data() || {}) }))
        );
      } else {
        setFriendsList([]);
      }
    } catch (error) {
      console.error("Error fetching profile:", error);
    }
  };

  // --------------------------------------------------
  // Fetch profile when component mounts or user changes
  // --------------------------------------------------
  useEffect(() => {
    fetchProfile();
  }, [user]);

  // --------------------------------------------------
  // Messaging functionality
  // --------------------------------------------------
  // Creates a unique and consistent chat ID
  // and navigates to the chat page
  const handleMessageBuddy = (buddyId) => {
    if (!user) return;

    // Sort IDs to ensure same chat room for both users
    const chatId = [user.uid, buddyId].sort().join("_");

    // Navigate to chat route
    navigate(`/chat/${chatId}`);
  };

  // --------------------------------------------------
  // Loading / Authentication Guards
  // --------------------------------------------------
  if (!user)
    return (
      <p className="loading-text">
        Please login to view your profile.
      </p>
    );

  if (!userData)
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
      </div>
    );

  return (
    <div className="profile-page-container">
      <div className="profile-grid">

        {/* =======================================
            MAIN PROFILE CARD
        ======================================= */}
        <div className="profile-card-main">
          <div className="profile-header">
            <img
              className="profile-avatar"
              src={userData.profilePic || "/default-avatar.png"}
              alt={userData.name || "Profile"}
            />
            <h1 className="profile-name">
              {userData.name || user.displayName}
            </h1>
            <p className="profile-email">{userData.email}</p>
          </div>

          {/* Profile Details */}
          <div className="profile-details">
            <div className="detail-item">
              <InfoIcon>📍</InfoIcon>
              <div>
                <strong>Location</strong>
                <span>
                  {userData.city || "—"}, {userData.area || "—"}
                </span>
              </div>
            </div>

            <div className="detail-item">
              <InfoIcon>🏀</InfoIcon>
              <div>
                <strong>Favorite Sport</strong>
                <span>{userData.sport || "—"}</span>
              </div>
            </div>
          </div>

          {/* Bio Section */}
          <div className="profile-bio">
            <p>
              {userData.bio ||
                "No bio yet. Click 'Edit Profile' to add one!"}
            </p>
          </div>

          {/* Profile Action Buttons */}
          <div className="profile-actions">
            <button
              onClick={() => navigate("/edit-profile")}
              className="btn primary"
            >
              Edit Profile
            </button>
            <Link to="/dashboard" className="btn secondary">
              View Events
            </Link>
          </div>
        </div>

        {/* =======================================
            RIGHT SIDE PANELS
        ======================================= */}
        <div className="profile-side-panels">

          {/* -------- Buddy Requests Panel -------- */}
          <div className="side-card">
            <h3 className="side-card-title">Buddy Requests</h3>

            {pendingUsers.length === 0 ? (
              <p className="empty-state">No new requests.</p>
            ) : (
              <ul className="user-list">
                {pendingUsers.map((u) => (
                  <li key={u.id} className="user-list-item">
                    <img
                      src={u.profilePic || "/default-avatar.png"}
                      alt={u.name}
                      className="user-avatar-small"
                    />

                    <div className="user-info">
                      <strong>{u.name || "Unknown User"}</strong>
                      <span>{u.city || ""}</span>
                    </div>

                    <div className="user-actions">
                      {/* Accept Request */}
                      <button
                        className="btn-icon accept"
                        onClick={async () => {
                          await acceptBuddyRequest(user.uid, u.id);
                          fetchProfile();
                        }}
                      >
                        ✓
                      </button>

                      {/* Reject Request */}
                      <button
                        className="btn-icon reject"
                        onClick={async () => {
                          await rejectBuddyRequest(user.uid, u.id);
                          fetchProfile();
                        }}
                      >
                        ×
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* -------- Friends / Buddies Panel -------- */}
          <div className="side-card">
            <h3 className="side-card-title">Your Buddies</h3>

            {friendsList.length === 0 ? (
              <p className="empty-state">Find and add buddies!</p>
            ) : (
              <ul className="user-list">
                {friendsList.map((f) => (
                  <li key={f.id} className="user-list-item">
                    <img
                      src={f.profilePic || "/default-avatar.png"}
                      alt={f.name}
                      className="user-avatar-small"
                    />

                    <div className="user-info">
                      <Link
                        to={`/user/${f.id}`}
                        className="user-link"
                      >
                        {f.name || "User"}
                      </Link>
                      <span>{f.sport || f.city}</span>
                    </div>

                    <div className="user-actions">
                      {/* Message Buddy */}
                      <button
                        className="btn-icon message"
                        title="Message"
                        onClick={() =>
                          handleMessageBuddy(f.id)
                        }
                      >
                        💬
                      </button>

                      {/* Remove Buddy */}
                      <button
                        className="btn-icon remove"
                        title="Remove Buddy"
                        onClick={async () => {
                          await removeBuddy(user.uid, f.id);
                          fetchProfile();
                        }}
                      >
                        -
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}















