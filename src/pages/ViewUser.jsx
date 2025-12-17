// src/pages/ViewUser.jsx

// React hooks
import React, { useEffect, useState } from "react";

// Router hook to read URL params
import { useParams } from "react-router-dom";

// Firestore helpers
import { doc, getDoc } from "firebase/firestore";

// Firebase services
import { db, auth } from "../services/firebase";

// SweetAlert for user-friendly alerts
import Swal from "sweetalert2";

// Buddy system services
import {
  sendBuddyRequest,
  removeBuddy
} from "../services/buddyService";

// Styles
import "./ViewUser.css";

// --------------------------------------------------
// ViewUser Page
// - Shows public profile of another user
// - Allows sending/removing buddy requests
// --------------------------------------------------
export default function ViewUser() {
  // Get user UID from URL (/view-user/:uid)
  const { uid } = useParams();

  // State to store viewed user's data
  const [userData, setUserData] = useState(null);

  // Logged-in user
  const currentUser = auth.currentUser;

  // --------------------------------------------------
  // Fetch viewed user's profile data
  // --------------------------------------------------
  useEffect(() => {
    async function load() {
      const snap = await getDoc(doc(db, "users", uid));
      setUserData(snap.exists() ? snap.data() : null);
    }

    load();
  }, [uid]);

  // Loading state
  if (!userData) return <p>Loading...</p>;

  // --------------------------------------------------
  // Buddy relationship checks
  // --------------------------------------------------

  // Check if current user is already a friend
  const amIFriend =
    currentUser && userData.friends?.includes(currentUser.uid);

  // Check if buddy request is already sent
  const requestSent =
    currentUser &&
    userData.friendRequestsReceived?.includes(currentUser.uid);

  // Note:
  // friendRequestsSent for the current user can be checked
  // by fetching the current user's document if required

  return (
    <section className="view-user-page">
      <div className="view-card">
        {/* User Profile Image */}
        <img
          src={userData.profilePic || "/default-avatar.png"}
          alt={userData.name}
          className="profile-photo"
        />

        {/* Basic User Info */}
        <h2>{userData.name}</h2>
        <p className="muted">
          {userData.city} • {userData.area}
        </p>

        <p>
          <strong>Sport:</strong> {userData.sport || "—"}
        </p>

        {/* User Bio */}
        <p className="bio">{userData.bio || "No bio"}</p>

        {/* Action Buttons */}
        <div className="actions">
          {/* Prevent actions on own profile */}
          {currentUser && currentUser.uid !== uid && (
            <>
              {/* If already friends */}
              {amIFriend ? (
                <button
                  className="btn outline"
                  onClick={async () => {
                    await removeBuddy(currentUser.uid, uid);
                    window.location.reload();
                  }}
                >
                  Remove Buddy
                </button>

              ) : requestSent ? (
                // If request already sent
                <button className="btn outline" disabled>
                  Request Pending
                </button>

              ) : (
                // Send buddy request
                <button
                  className="bttn"
                  onClick={async () => {
                    await sendBuddyRequest(currentUser.uid, uid);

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
                  }}
                >
                  Send Buddy Request
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}
