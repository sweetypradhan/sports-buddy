// React hooks for state and lifecycle management
import React, { useState, useEffect } from "react";

// Firestore helpers to read and update documents
import { doc, getDoc, updateDoc } from "firebase/firestore";

// Firebase instances (Firestore + Auth)
import { db, auth } from "../services/firebase";

// React Router hooks
import { useNavigate, useParams } from "react-router-dom";

// Utility to format date for datetime-local input
import { format } from "date-fns";

// Component-specific styles
import "./AddEvent.css"; 

export default function EditEvent() {
  // Get event ID from URL (/edit-event/:id)
  const { id } = useParams();

  // Used to redirect user after successful update
  const navigate = useNavigate();

  // Form state (null until data is fetched)
  const [form, setForm] = useState(null);

  // Loading state for submit button
  const [loading, setLoading] = useState(false);

  // Error state for authorization or missing event
  const [error, setError] = useState(null);

  // ----------------------------------------------------
  // Fetch event data on component mount
  // ----------------------------------------------------
  useEffect(() => {
    const fetchEvent = async () => {
      // Reference to the event document
      const docRef = doc(db, "events", id);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        const eventData = docSnap.data();

        // Check if logged-in user is the creator of the event
        if (auth.currentUser && auth.currentUser.uid === eventData.createdByUid) {

          // Convert Firestore Timestamp → datetime-local format
          const formattedDateTime = eventData.dateTime?.toDate()
            ? format(eventData.dateTime.toDate(), "yyyy-MM-dd'T'HH:mm")
            : '';

          // Populate form with existing event data
          setForm({ ...eventData, dateTime: formattedDateTime });
        } else {
          // Prevent unauthorized editing
          setError("You are not authorized to edit this event.");
        }
      } else {
        setError("Event not found.");
      }
    };

    fetchEvent();
  }, [id]);

  // ----------------------------------------------------
  // Handle input changes (controlled inputs)
  // ----------------------------------------------------
  const handleChange = (e) =>
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));

  // ----------------------------------------------------
  // Handle form submission (update event)
  // ----------------------------------------------------
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const eventRef = doc(db, "events", id);

      // Update event data in Firestore
      await updateDoc(eventRef, {
        ...form,
        dateTime: new Date(form.dateTime), // Convert back to Date
      });

      // Redirect to dashboard after success
      navigate("/dashboard");
    } catch (err) {
      console.error(err);
      alert("Failed to update event: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  // ----------------------------------------------------
  // UI states: Error & Loading
  // ----------------------------------------------------
  if (error) {
    return (
      <div
        className="error-message"
        style={{ color: "white", textAlign: "center", marginTop: "50px" }}
      >
        <h2>{error}</h2>
      </div>
    );
  }

  if (!form) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  // ----------------------------------------------------
  // Main Edit Event Form
  // ----------------------------------------------------
  return (
    <section className="add-event-page">
      <form className="add-event-card animate-card" onSubmit={handleSubmit}>
        <h2>
          <span className="header-icon">✏️</span> Edit Your Event
        </h2>

        {/* Event title & sport */}
        <div className="form-row animate-form-element">
          <div className="form-group">
            <label htmlFor="title">Event Title</label>
            <input
              id="title"
              className="form-input"
              name="title"
              value={form.title}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="sportName">Sport Name</label>
            <input
              id="sportName"
              className="form-input"
              name="sportName"
              value={form.sportName}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        {/* Location details */}
        <div className="form-row animate-form-element">
          <div className="form-group">
            <label htmlFor="cityName">City</label>
            <input
              id="cityName"
              className="form-input"
              name="cityName"
              value={form.cityName}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label htmlFor="areaName">Area</label>
            <input
              id="areaName"
              className="form-input"
              name="areaName"
              value={form.areaName}
              onChange={handleChange}
            />
          </div>
        </div>

        {/* Date & Time */}
        <div className="form-group animate-form-element">
          <label htmlFor="dateTime">Date & Time</label>
          <input
            id="dateTime"
            className="form-input"
            type="datetime-local"
            name="dateTime"
            value={form.dateTime}
            onChange={handleChange}
            required
          />
        </div>

        {/* Description */}
        <div className="form-group animate-form-element">
          <label htmlFor="description">Description</label>
          <textarea
            id="description"
            className="form-textarea"
            name="description"
            value={form.description}
            onChange={handleChange}
          />
        </div>

        {/* Submit button */}
        <button
          className="add-event-button animate-form-element"
          disabled={loading}
        >
          {loading ? "Updating..." : "Update Event"}
        </button>
      </form>
    </section>
  );
}
