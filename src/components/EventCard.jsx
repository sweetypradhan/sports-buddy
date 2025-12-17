// src/components/EventCard.jsx
import React from "react";
import { Link } from "react-router-dom";
import { format } from "date-fns";
import "./EventCard.css";

/**
 * EventCard Component
 * Displays a summary of an event including title, sport, location, date, and a short description.
 * Props:
 *  - event: Object containing event details from Firestore or local state
 */
export default function EventCard({ event }) {
  // Convert Firestore timestamp to JS Date object if necessary
  const dt = event.dateTime?.toDate ? event.dateTime.toDate() : new Date(event.dateTime);

  return (
    <article className="event-cards">
      
      {/* Left Section: Event Info */}
      <div className="event-card-left">
        {/* Event Title */}
        <h3 className="names">{event.title}</h3>

        {/* Sport and Location */}
        <p className="meta">
          {event.sportName} • {event.cityName} / {event.areaName}
        </p>

        {/* Event Date & Time formatted nicely */}
        <p className="meta">{format(dt, "PPPpp")}</p>

        {/* Short description, limited to 120 characters */}
        <p className="desc">
          {event.description?.slice(0, 120)}
          {event.description?.length > 120 ? "..." : ""}
        </p>
      </div>

      {/* Right Section: Action Button */}
      <div className="event-card-right">
        {/* Link to detailed event page */}
        <Link to={`/events/${event.id}`} className="btn">
          View
        </Link>
      </div>
    </article>
  );
}
