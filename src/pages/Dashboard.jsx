// React core & hooks
import React, { useEffect, useState, useMemo } from "react";

// React Router utilities
import { useSearchParams, Link } from "react-router-dom";

// Firebase services
import { auth, db } from "../services/firebase";

// Firestore helpers
import {
  collection,
  query,
  getDocs,
  orderBy,
  where,
  doc,
  deleteDoc,
} from "firebase/firestore";

// Firebase auth hook
import { useAuthState } from "react-firebase-hooks/auth";

// Reusable event card component
import EventCard from "../components/EventCard";

// SweetAlert for confirmations
import Swal from "sweetalert2";

// Component styles
import "./Dashboard.css";

export default function Dashboard() {
  /* -------------------- AUTH & CORE STATE -------------------- */

  // Logged-in user and loading state
  const [user, loadingUser] = useAuthState(auth);

  // All events fetched from Firestore
  const [events, setEvents] = useState([]);

  // Loading indicator for events
  const [loadingEvents, setLoadingEvents] = useState(true);

  /* -------------------- USER STATS STATE -------------------- */

  // Count of events user has joined
  const [joinedEventsCount, setJoinedEventsCount] = useState(0);

  // Count of events already completed by user
  const [completedEventsCount, setCompletedEventsCount] = useState(0);

  /* -------------------- FILTER STATE -------------------- */

  // Current sport filter
  const [filter, setFilter] = useState("all");

  // Read query params from URL
  const [searchParams] = useSearchParams();

  // Sport filter from URL (?sport=football)
  const sportFilterFromURL = searchParams.get("sport");

  /* -------------------- SYNC FILTER WITH URL -------------------- */

  useEffect(() => {
    if (sportFilterFromURL) {
      setFilter(sportFilterFromURL);
    } else {
      setFilter("all");
    }
  }, [sportFilterFromURL]);

  /* -------------------- LOAD ALL EVENTS -------------------- */

  useEffect(() => {
    async function loadAllEvents() {
      setLoadingEvents(true);
      try {
        const eventsRef = collection(db, "events");
        const q = query(eventsRef, orderBy("dateTime", "asc"));
        const snap = await getDocs(q);

        // Store all events with IDs
        setEvents(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      } catch (err) {
        console.error("Error loading events:", err);
      } finally {
        setLoadingEvents(false);
      }
    }

    loadAllEvents();
  }, []);

  /* -------------------- LOAD USER-SPECIFIC STATS -------------------- */

  useEffect(() => {
    const fetchUserStats = async () => {
      if (!user) {
        setJoinedEventsCount(0);
        setCompletedEventsCount(0);
        return;
      }

      try {
        const eventsRef = collection(db, "events");

        // Fetch events where user is an attendee
        const q = query(
          eventsRef,
          where("attendees", "array-contains", user.uid)
        );

        const querySnapshot = await getDocs(q);
        const joinedEvents = querySnapshot.docs;

        // Determine completed events
        const now = new Date();
        const completedEvents = joinedEvents.filter((doc) => {
          const eventData = doc.data();
          return (
            eventData.dateTime &&
            eventData.dateTime.toDate() < now
          );
        });

        setJoinedEventsCount(joinedEvents.length);
        setCompletedEventsCount(completedEvents.length);
      } catch (err) {
        console.error("Error fetching user stats:", err);
      }
    };

    if (!loadingUser) {
      fetchUserStats();
    }
  }, [user, loadingUser, events]);

  /* -------------------- SPLIT EVENTS (MY EVENTS vs OTHERS) -------------------- */

  const [myEvents, otherEvents] = useMemo(() => {
    if (!user) return [[], events];

    const userCreatedEvents = [];
    const publicEvents = [];

    for (const event of events) {
      if (event.createdByUid === user.uid) {
        userCreatedEvents.push(event);
      } else {
        publicEvents.push(event);
      }
    }

    return [userCreatedEvents, publicEvents];
  }, [events, user]);

  /* -------------------- APPLY FILTER TO PUBLIC EVENTS -------------------- */

  const filteredOtherEvents =
    filter === "all"
      ? otherEvents
      : otherEvents.filter(
          (e) =>
            e.sportName &&
            e.sportName.toLowerCase() === filter.toLowerCase()
        );

  /* -------------------- DELETE EVENT HANDLER -------------------- */

  const handleDelete = async (eventId) => {
    const result = await Swal.fire({
      title: "Delete Event?",
      text: "This action cannot be undone!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#8A2BE2",
      cancelButtonColor: "#d33",
      confirmButtonText: "Yes, delete it",
      cancelButtonText: "Cancel",
      background: "#1a1c2c",
      color: "#fff",
    });

    if (result.isConfirmed) {
      try {
        // Delete event from Firestore
        await deleteDoc(doc(db, "events", eventId));

        // Remove event from UI
        setEvents((prev) =>
          prev.filter((event) => event.id !== eventId)
        );

        Swal.fire({
          title: "Deleted!",
          text: "The event has been removed successfully.",
          icon: "success",
          confirmButtonColor: "#8A2BE2",
          background: "#1a1c2c",
          color: "#fff",
          timer: 2000,
        });
      } catch (err) {
        console.error("Error deleting event:", err);

        Swal.fire({
          title: "Error",
          text: "Failed to delete the event. Please try again.",
          icon: "error",
          confirmButtonColor: "#d33",
          background: "#1a1c2c",
          color: "#fff",
        });
      }
    }
  };

  /* -------------------- UI RENDER -------------------- */

  return (
    <section className="dashboard-page">

      {/* Background & animations */}
      <div className="dashboard-background">
        <div className="bg-gradient"></div>
        <div className="floating-shape shape-1"></div>
        <div className="floating-shape shape-2"></div>
        <div className="floating-shape shape-3"></div>
      </div>

      <div className="dashboard-container">

        {/* ---------------- HERO SECTION ---------------- */}
        <div className="dashboard-hero fade-in">
          <div className="hero-content">
            <div className="welcome-badge slide-in-left">
              <span className="badge-icon">👋</span>
              <span>Welcome back!</span>
            </div>

            <h2 className="hero-title">
              Hi,{" "}
              <span className="gradient-text">
                {user?.displayName || "Buddy"}
              </span>
            </h2>

            <p className="hero-subtitle">
              Discover and join exciting sports events near you
            </p>
          </div>

          {/* User stats cards */}
          <div className="hero-stats slide-in-right">
            <div className="stat-card">
              <div className="stat-icon">🎯</div>
              <div className="stat-number">{events.length}</div>
              <div className="stat-label">Active Events</div>
            </div>

            <div className="stat-card">
              <div className="stat-icon">⚡</div>
              <div className="stat-number">
                {joinedEventsCount}
              </div>
              <div className="stat-label">Joined</div>
            </div>

            <div className="stat-card">
              <div className="stat-icon">🏆</div>
              <div className="stat-number">
                {completedEventsCount}
              </div>
              <div className="stat-label">Completed</div>
            </div>
          </div>
        </div>

        {/* ---------------- MANAGE MY EVENTS ---------------- */}
        {myEvents.length > 0 && (
          <div className="my-events-section fade-in-up">
            <h2 className="section-title">
              Manage Your Events
            </h2>

            <div className="events-gridss">
              {myEvents.map((ev, idx) => (
                <div
                  key={ev.id}
                  className="event-card-wrapper"
                  style={{ "--card-index": idx }}
                >
                  <EventCard event={ev} />

                  <div className="event-actions">
                    <Link
                      to={`/edit-event/${ev.id}`}
                      className="edit-button"
                    >
                      Edit
                    </Link>
                    <button
                      onClick={() => handleDelete(ev.id)}
                      className="delete-button"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ---------------- DISCOVER EVENTS ---------------- */}
        <div className="events-section fade-in-up">

          {/* Filter buttons */}
          <div className="filter-section fade-in-up">
            <h3 className="section-titlee">
              <span className="title-icon">🔍</span>
              Browse Events
            </h3>

            <div className="filter-buttons">
              <button className={`filter-btn ${filter === "all" ? "active" : ""}`} onClick={() => setFilter("all")}>All Sports</button>
              <button className={`filter-btn ${filter === "football" ? "active" : ""}`} onClick={() => setFilter("football")}>⚽ Football</button>
              <button className={`filter-btn ${filter === "basketball" ? "active" : ""}`} onClick={() => setFilter("basketball")}>🏀 Basketball</button>
              <button className={`filter-btn ${filter === "tennis" ? "active" : ""}`} onClick={() => setFilter("tennis")}>🎾 Tennis</button>
              <button className={`filter-btn ${filter === "cricket" ? "active" : ""}`} onClick={() => setFilter("cricket")}>🏏 Cricket</button>
              <button className={`filter-btn ${filter === "volleyball" ? "active" : ""}`} onClick={() => setFilter("volleyball")}>🏐 Volleyball</button>
              <button className={`filter-btn ${filter === "badminton" ? "active" : ""}`} onClick={() => setFilter("badminton")}>🏸 Badminton</button>
              <button className={`filter-btn ${filter === "Hockey" ? "active" : ""}`} onClick={() => setFilter("Hockey")}>🏒 Hockey</button>
            </div>
          </div>

          {/* Events grid */}
          {loadingEvents ? (
            <div className="loading-container">
              <div className="loading-spinner"></div>
            </div>
          ) : (
            <div className="events-gridss">
              {filteredOtherEvents.length > 0 ? (
                filteredOtherEvents.map((ev, idx) => (
                  <div
                    key={ev.id}
                    className="event-card-wrapper"
                    style={{ "--card-index": idx }}
                  >
                    <EventCard event={ev} />
                  </div>
                ))
              ) : (
                <div className="empty-state">
                  <div className="empty-icon">📭</div>
                  <h3>No events found for "{filter}"</h3>
                  <p>
                    Try adjusting your filters or be the
                    first to create an event!
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}


