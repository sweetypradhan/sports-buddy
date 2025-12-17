// React core & hooks
import React, { useEffect, useState } from "react";

// Firebase authentication & database
import { auth, db } from "../services/firebase";
import { signOut } from "firebase/auth";

// Firestore helpers
import {
  collection,
  getDocs,
  deleteDoc,
  doc,
  getDoc,
  updateDoc,
  Timestamp, // Used for date-time conversion
} from "firebase/firestore";

// React Router for navigation
import { useNavigate } from "react-router-dom";

// SweetAlert2 for confirmation & edit modals
import Swal from "sweetalert2";

// Component styles
import "./AdminDashboard.css";

export default function AdminDashboard() {
  const navigate = useNavigate();

  /* -------------------- STATE MANAGEMENT -------------------- */

  // Logged-in admin user details
  const [admin, setAdmin] = useState(null);

  // List of all registered users
  const [users, setUsers] = useState([]);

  // List of all events
  const [events, setEvents] = useState([]);

  // Loading state while verifying admin access
  const [loading, setLoading] = useState(true);

  /* -------------------- AUTH & ROLE VERIFICATION -------------------- */

  useEffect(() => {
    // Listen for authentication state changes
    const unsubscribe = auth.onAuthStateChanged(async (currentUser) => {

      // Redirect to login if not authenticated
      if (!currentUser) {
        navigate("/login");
        return;
      }

      // Fetch current user's role from Firestore
      const userDocRef = doc(db, "users", currentUser.uid);
      const userDoc = await getDoc(userDocRef);

      // Restrict access if user is not an admin
      if (!userDoc.exists() || userDoc.data().role !== "admin") {
        Swal.fire("Access Denied", "Admins only!", "error");
        signOut(auth);
        navigate("/");
        return;
      }

      // Store admin details and load dashboard data
      setAdmin(userDoc.data());
      fetchUsers();
      fetchEvents();
      setLoading(false);
    });

    // Cleanup auth listener on unmount
    return () => unsubscribe();
  }, [navigate]);

  /* -------------------- DATA FETCHING -------------------- */

  // Fetch all users from Firestore
  async function fetchUsers() {
    const usersSnap = await getDocs(collection(db, "users"));
    setUsers(usersSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
  }

  // Fetch all events from Firestore
  async function fetchEvents() {
    const eventsSnap = await getDocs(collection(db, "events"));
    setEvents(eventsSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
  }

  /* -------------------- USER MANAGEMENT -------------------- */

  // Delete a user after confirmation
  async function deleteUser(id) {
    const res = await Swal.fire({
      title: "Delete User?",
      text: "This will permanently remove user data!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      confirmButtonText: "Delete",
    });

    if (res.isConfirmed) {
      await deleteDoc(doc(db, "users", id));
      fetchUsers();
      Swal.fire("Deleted!", "User removed successfully", "success");
    }
  }

  /* -------------------- EVENT MANAGEMENT -------------------- */

  // Delete an event after confirmation
  async function deleteEvent(id) {
    const res = await Swal.fire({
      title: "Delete Event?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      confirmButtonText: "Delete",
    });

    if (res.isConfirmed) {
      await deleteDoc(doc(db, "events", id));
      fetchEvents();
      Swal.fire("Deleted!", "Event deleted successfully", "success");
    }
  }

  /**
   * Edit event details using SweetAlert modal
   * Allows admin to update city, area & date-time
   */
  async function handleEditEvent(ev) {
    const { value: form } = await Swal.fire({
      title: "Edit Event",
      html: `
        <input id="city" class="swal2-input" placeholder="City" value="${ev.cityName || ""}">
        <input id="area" class="swal2-input" placeholder="Area" value="${ev.areaName || ""}">
        <input id="datetime" type="datetime-local" class="swal2-input"
          value="${ev.dateTime ? new Date(ev.dateTime.toDate()).toISOString().slice(0, 16) : ""}">
      `,
      showCancelButton: true,
      confirmButtonText: "Update",
      confirmButtonColor: "#8A2BE2",
      preConfirm: () => ({
        cityName: document.getElementById("city").value,
        areaName: document.getElementById("area").value,
        dateTime: document.getElementById("datetime").value,
      }),
    });

    if (!form) return;

    try {
      // Convert date string back to Firestore Timestamp
      const updatedData = {
        cityName: form.cityName,
        areaName: form.areaName,
        ...(form.dateTime && {
          dateTime: Timestamp.fromDate(new Date(form.dateTime)),
        }),
      };

      // Update event document in Firestore
      await updateDoc(doc(db, "events", ev.id), updatedData);

      Swal.fire("Updated!", "Event updated successfully 🎉", "success");
      fetchEvents();
    } catch (err) {
      console.error(err);
      Swal.fire("Error", "Failed to update event", "error");
    }
  }

  /* -------------------- LOGOUT -------------------- */

  // Sign out admin and redirect to login
  function handleLogout() {
    signOut(auth);
    navigate("/login");
  }

  /* -------------------- LOADING STATE -------------------- */

  if (loading) {
    return (
      <p style={{ textAlign: "center", marginTop: 50 }}>
        Verifying credentials...
      </p>
    );
  }

  /* -------------------- UI RENDER -------------------- */

  return (
    <div className="admin-dashboard-container">

      {/* Dashboard Header */}
      <header className="admin-header">
        <div>
          <h1>Admin Dashboard</h1>
          <p>Welcome, {admin?.name || admin?.email} 👋</p>
        </div>
        <button onClick={handleLogout} className="admin-logout-btn">
          Logout
        </button>
      </header>

      {/* -------------------- USERS TABLE -------------------- */}
      <section className="admin-section">
        <h2>Manage Users</h2>

        <table className="admin-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td data-label="Name">{u.name}</td>
                <td data-label="Email">{u.email}</td>
                <td data-label="Role">
                  {/* Role-based styling */}
                  <span
                    className={
                      u.role === "admin" ? "role-admin" : "role-user"
                    }
                  >
                    {u.role}
                  </span>
                </td>
                <td data-label="Actions" className="actions-cell">
                  <button
                    className="admin-delete-btn"
                    onClick={() => deleteUser(u.id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* -------------------- EVENTS TABLE -------------------- */}
      <section className="admin-section">
        <h2>Manage Events</h2>

        <table className="admin-table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Sport</th>
              <th>City</th>
              <th>Date & Time</th>
              <th>Organizer</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {events.map((ev) => (
              <tr key={ev.id}>
                <td data-label="Title">{ev.title}</td>
                <td data-label="Sport">{ev.sportName}</td>
                <td data-label="City">{ev.cityName}</td>
                <td data-label="Date & Time">
                  {ev.dateTime?.toDate().toLocaleString()}
                </td>
                <td data-label="Organizer">{ev.createdByName}</td>
                <td data-label="Actions" className="actions-cell">
                  <button
                    className="admin-edit-btn"
                    onClick={() => handleEditEvent(ev)}
                  >
                    Edit
                  </button>
                  <button
                    className="admin-delete-btn"
                    onClick={() => deleteEvent(ev.id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}






