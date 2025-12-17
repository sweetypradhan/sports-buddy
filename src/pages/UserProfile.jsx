// src/pages/UserProfile.jsx

// React hooks
import React, { useEffect, useState } from "react";

// Router utilities
import { useParams, Link } from "react-router-dom";

// Firebase services
import { db, auth } from "../services/firebase";

// Firestore methods
import {
  doc,
  getDoc,
  collection,
  query,
  where,
  getDocs,
} from "firebase/firestore";

// Styles
import "./Profile.css";

// --------------------------------------------------
// Public User Profile Page (View Other Users)
// --------------------------------------------------
export default function UserProfile() {
  // Get userId from URL (/user/:userId)
  const { userId } = useParams();

  // State to store user profile data
  const [userData, setUserData] = useState(null);

  // State to store events created by this user
  const [userEvents, setUserEvents] = useState([]);

  // Loading state for API calls
  const [loading, setLoading] = useState(true);

  // Currently logged-in user
  const currentUser = auth.currentUser;

  // --------------------------------------------------
  // Fetch user profile data and their created events
  // --------------------------------------------------
  useEffect(() => {
    const fetchUserData = async () => {
      setLoading(true);
      try {
        // --------------------------------------
        // 1. Fetch user profile from Firestore
        // --------------------------------------
        const userDocRef = doc(db, "users", userId);
        const userDoc = await getDoc(userDocRef);

        if (userDoc.exists()) {
          setUserData({
            id: userDoc.id,
            ...userDoc.data(),
          });
        }

        // --------------------------------------
        // 2. Fetch events created by this user
        // --------------------------------------
        const eventsRef = collection(db, "events");
        const q = query(eventsRef, where("createdBy", "==", userId));
        const eventSnap = await getDocs(q);

        setUserEvents(
          eventSnap.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
          }))
        );
      } catch (error) {
        console.error("Error fetching user data:", error);
      } finally {
        setLoading(false);
      }
    };

    // Fetch only if userId exists
    if (userId) {
      fetchUserData();
    }
  }, [userId]);

  // --------------------------------------------------
  // Loading & error states
  // --------------------------------------------------
  if (loading) {
    return <p className="loading-text">Loading profile...</p>;
  }

  if (!userData) {
    return <p className="loading-text">User not found.</p>;
  }

  // --------------------------------------------------
  // Redirect if user tries to view their own public page
  // --------------------------------------------------
  if (currentUser && currentUser.uid === userId) {
    window.location.href = "/profile";
    return null;
  }

  return (
    <div className="profile-page-container">
      <div className="profile-grid">
        {/* Main Profile Card */}
        <div className="profile-card-main">
          <div className="profile-header">
            <img
              className="profile-avatar"
              src={userData.profilePic || "/default-avatar.png"}
              alt={userData.name}
            />
            <h1 className="profile-name">{userData.name}</h1>
            <p className="profile-email">{userData.email}</p>
          </div>

          {/* Profile Details */}
          <div className="profile-details">
            <div className="detail-item">
              <span className="info-icon">📍</span>
              <div>
                <strong>Location</strong>
                <span>
                  {userData.city || "—"}, {userData.area || "—"}
                </span>
              </div>
            </div>

            <div className="detail-item">
              <span className="info-icon">🏀</span>
              <div>
                <strong>Favorite Sport</strong>
                <span>{userData.sport || "—"}</span>
              </div>
            </div>
          </div>

          {/* User Bio */}
          <div className="profile-bio">
            <p>
              {userData.bio || "This user hasn't written a bio yet."}
            </p>
          </div>
        </div>

        {/* Side Panel: User Events */}
        <div className="profile-side-panels">
          <div className="side-card">
            <h3 className="side-card-title">
              {userData.name}'s Events
            </h3>

            {userEvents.length === 0 ? (
              <p className="empty-state">No events created yet.</p>
            ) : (
              <ul className="user-list">
                {userEvents.map((event) => (
                  <li key={event.id} className="user-list-item">
                    <div className="user-info">
                      <strong>
                        {event.sport} at {event.location}
                      </strong>
                      <span>
                        {new Date(
                          event.dateTime.seconds * 1000
                        ).toLocaleString()}
                      </span>
                    </div>

                    {/* Navigate to event details page */}
                    <Link
                      to={`/event/${event.id}`}
                      className="btn secondary"
                    >
                      Details
                    </Link>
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
