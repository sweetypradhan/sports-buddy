// React core & hooks
import React, { useState } from "react";

// Firebase Firestore helpers
import { collection, addDoc } from "firebase/firestore";

// Firebase configuration (db, auth & timestamp utility)
import { db, auth, timestamp } from "../services/firebase";

// React Router for navigation after event creation
import { useNavigate } from "react-router-dom";

// Component styles
import "./AddEvent.css";

export default function AddEvent() {

  /**
   * Form state for creating a new event
   * Stores all input field values
   */
  const [form, setForm] = useState({
    title: "",
    sportName: "",
    cityName: "",
    areaName: "",
    dateTime: "",
    description: "",
    skillLevel: "Beginner",
    maxPlayers: ""
  });

  // Loading state to disable button during submission
  const [loading, setLoading] = useState(false);

  // Hook to redirect user after successful submission
  const navigate = useNavigate();

  /**
   * Handles all input changes
   * Uses input "name" attribute to update corresponding field
   */
  const handleChange = (e) =>
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value
    }));

  /**
   * Handles form submission
   * - Prevents default form reload
   * - Checks user authentication
   * - Saves event data to Firestore
   * - Redirects to dashboard on success
   */
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Prevent event creation if user is not logged in
    if (!auth.currentUser) {
      return alert("Please login to create an event.");
    }

    setLoading(true);

    try {
      // Add new event document to Firestore
      await addDoc(collection(db, "events"), {
        ...form,
        createdByUid: auth.currentUser.uid,
        createdByName:
          auth.currentUser.displayName || auth.currentUser.email,
        dateTime: new Date(form.dateTime), // Convert string to Date object
        createdAt: timestamp() // Firestore server timestamp
      });

      // Redirect to dashboard after successful creation
      navigate("/dashboard");
    } catch (err) {
      console.error(err);
      alert("Failed to create event: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="add-event-page">

      {/* Event Creation Form */}
      <form className="add-event-card animate-card" onSubmit={handleSubmit}>

        {/* Form Header */}
        <h2>
          <span className="header-icon">⚽</span> Create New Event
        </h2>
        <p className="header-subtitle">
          Organize your next sports gathering and connect with players
        </p>

        {/* --- ROW 1: Event Title & Sport Name --- */}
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

        {/* --- ROW 2: City & Area --- */}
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

        {/* --- ROW 3: Date & Time (Full Width) --- */}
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

        {/* --- ROW 4: Skill Level & Max Players --- */}
        <div className="form-row animate-form-element">
          <div className="form-group">
            <label htmlFor="skillLevel">Skill Level</label>
            <select
              id="skillLevel"
              className="form-select"
              name="skillLevel"
              value={form.skillLevel}
              onChange={handleChange}
            >
              <option>Beginner</option>
              <option>Intermediate</option>
              <option>Pro</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="maxPlayers">Max Players (Optional)</label>
            <input
              id="maxPlayers"
              className="form-input"
              type="number"
              min="1"
              name="maxPlayers"
              value={form.maxPlayers}
              onChange={handleChange}
            />
          </div>
        </div>

        {/* --- ROW 5: Description (Full Width) --- */}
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

        {/* Submit Button */}
        <button
          className="add-event-button animate-form-element"
          disabled={loading}
        >
          {loading ? "Creating..." : "Create Event"}
        </button>

      </form>
    </section>
  );
}

