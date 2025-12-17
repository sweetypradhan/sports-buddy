// src/pages/EventDetails.jsx

// React hooks
import React, { useEffect, useState } from "react";

// Firestore helpers for reading & updating event and user data
import {
  doc,
  getDoc,
  updateDoc,
  arrayUnion,
  arrayRemove,
  collection,
  query,
  where,
  getDocs,
} from "firebase/firestore";

// Firebase config
import { db, auth } from "../services/firebase";

// Router utilities
import { useParams, Link } from "react-router-dom";

// Auth hook to track logged-in user
import { useAuthState } from "react-firebase-hooks/auth";

// Date formatting utility
import { format } from "date-fns";

// Styles
import "./EventDetails.css";

export default function EventDetails() {
  // Get event ID from URL
  const { id } = useParams();

  // Currently logged-in user (null if not logged in)
  const [user] = useAuthState(auth);

  // --------------------------------------------------
  // Component state
  // --------------------------------------------------
  const [event, setEvent] = useState(null);       // Event details
  const [attendees, setAttendees] = useState([]); // Attendee user profiles
  const [loading, setLoading] = useState(true);   // Page loading state
  const [isProcessing, setIsProcessing] = useState(false); // Join/Leave button state

  // Check if the logged-in user has already joined the event
  const isUserJoined = event?.attendees?.includes(user?.uid);

  // --------------------------------------------------
  // Fetch event details from Firestore
  // --------------------------------------------------
  useEffect(() => {
    async function loadEvent() {
      if (!id) return;

      setLoading(true);
      try {
        const docRef = doc(db, "events", id);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          const eventData = docSnap.data();

          // Ensure attendees is always an array
          if (!eventData.attendees) {
            eventData.attendees = [];
          }

          setEvent({ id: docSnap.id, ...eventData });
        } else {
          console.log("Event not found");
        }
      } catch (err) {
        console.error("Error fetching event:", err);
      } finally {
        setLoading(false);
      }
    }

    loadEvent();
  }, [id]);

  // --------------------------------------------------
  // Fetch attendee profiles once event data is loaded
  // --------------------------------------------------
  useEffect(() => {
    async function loadAttendees() {
      // If no attendees, reset state
      if (!event || !event.attendees || event.attendees.length === 0) {
        setAttendees([]);
        return;
      }

      try {
        const usersRef = collection(db, "users");

        // Fetch all attendees in a single query using document IDs
        const q = query(usersRef, where("__name__", "in", event.attendees));
        const querySnapshot = await getDocs(q);

        const attendeesData = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));

        setAttendees(attendeesData);
      } catch (err) {
        console.error("Error fetching attendees:", err);
      }
    }

    loadAttendees();
  }, [event]); // Re-run when event attendees change

  // --------------------------------------------------
  // Join event handler
  // --------------------------------------------------
  const handleJoinEvent = async () => {
    if (!user) {
      alert("Please log in to join an event.");
      return;
    }

    setIsProcessing(true);
    const eventRef = doc(db, "events", id);

    try {
      // Add user ID to attendees array
      await updateDoc(eventRef, {
        attendees: arrayUnion(user.uid),
      });

      // Optimistic UI update
      setEvent((prev) => ({
        ...prev,
        attendees: [...prev.attendees, user.uid],
      }));
    } catch (err) {
      console.error("Error joining event:", err);
    } finally {
      setIsProcessing(false);
    }
  };

  // --------------------------------------------------
  // Leave event handler
  // --------------------------------------------------
  const handleLeaveEvent = async () => {
    if (!user) return;

    setIsProcessing(true);
    const eventRef = doc(db, "events", id);

    try {
      // Remove user ID from attendees array
      await updateDoc(eventRef, {
        attendees: arrayRemove(user.uid),
      });

      // Optimistic UI update
      setEvent((prev) => ({
        ...prev,
        attendees: prev.attendees.filter((uid) => uid !== user.uid),
      }));
    } catch (err) {
      console.error("Error leaving event:", err);
    } finally {
      setIsProcessing(false);
    }
  };

  // --------------------------------------------------
  // Loading state UI
  // --------------------------------------------------
  if (loading) {
    return (
      <section className="event-details-page">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p className="loading-text">Loading Event...</p>
        </div>
      </section>
    );
  }

  // --------------------------------------------------
  // Event not found UI
  // --------------------------------------------------
  if (!event) {
    return (
      <section className="event-details-page">
        <div className="event-details-container">
          <article className="event-detail-card">
            <h2>Event Not Found</h2>
            <p>Sorry, we couldn't find the event you're looking for.</p>
          </article>
        </div>
      </section>
    );
  }

  // Format Firestore Timestamp
  const formattedDate = event.dateTime?.toDate
    ? format(event.dateTime.toDate(), "PPPpp")
    : "Date not available";

  // --------------------------------------------------
  // Main Event Details UI
  // --------------------------------------------------
  return (
    <section className="event-details-page">
      <div className="event-details-background">
        {/* Optional animated background elements */}
      </div>

      <div className="event-details-container">
        <article className="event-detail-card">
          <h2>{event.title || "Event Title"}</h2>

          <p className="meta">
            <strong>Sport:</strong> {event.sportName} |{" "}
            <strong>Location:</strong> {event.cityName} / {event.areaName}
          </p>

          <p className="meta">
            <strong>When:</strong> {formattedDate}
          </p>

          <p>{event.description || "No description provided."}</p>
          <p><strong>Skill Level:</strong> {event.skillLevel || "All levels"}</p>
          <p><strong>Created by:</strong> {event.createdByName || "Unknown"}</p>

          <div className="event-actions-separator">
            {/* ---------------- JOIN / LEAVE BUTTON ---------------- */}
            {user && (
              isUserJoined ? (
                <button
                  onClick={handleLeaveEvent}
                  className="leave-btn"
                  disabled={isProcessing}
                >
                  {isProcessing ? "Processing..." : "Leave Event"}
                </button>
              ) : (
                <button
                  onClick={handleJoinEvent}
                  className="join-btn"
                  disabled={isProcessing}
                >
                  {isProcessing ? "Processing..." : "Join Event"}
                </button>
              )
            )}

            {/* ---------------- ATTENDEES LIST ---------------- */}
            <div className="attendees-section">
              <h3>Who's Going? ({attendees.length})</h3>

              {attendees.length > 0 ? (
                <div className="attendees-list">
                  {attendees.map((attendee) => (
                    <Link
                      to={`/user/${attendee.id}`}
                      key={attendee.id}
                      className="attendee-item"
                      title={attendee.name}
                    >
                      <img
                        src={attendee.profilePic || "https://via.placeholder.com/40"}
                        alt={attendee.name}
                        className="attendee-avatar"
                      />
                      <span className="attendee-name">{attendee.name}</span>
                    </Link>
                  ))}
                </div>
              ) : (
                <p>Be the first to join!</p>
              )}
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
