// src/pages/Home.jsx

// React
import React from "react";

// Router link for navigation
import { Link } from "react-router-dom";

// Hero illustration
import heroImage from "../assest/hero.png";

// Styles
import "./Home.css";

// --------------------------------------------------
// Static sports data shown on the home page
// --------------------------------------------------
const sportsData = [
  {
    name: "Cricket",
    image:
      "https://images.unsplash.com/photo-1593341646782-e0b495cff86d?w=600&auto=format&fit=crop&q=60",
  },
  {
    name: "Football",
    image:
      "https://images.pexels.com/photos/274506/pexels-photo-274506.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750",
  },
  {
    name: "Basketball",
    image:
      "https://images.pexels.com/photos/1752757/pexels-photo-1752757.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750",
  },
  {
    name: "Tennis",
    image:
      "https://images.pexels.com/photos/1432039/pexels-photo-1432039.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750",
  },
  {
    name: "Badminton",
    image:
      "https://images.unsplash.com/photo-1599391398131-cd12dfc6c24e?w=600&auto=format&fit=crop&q=60",
  },
  {
    name: "Volleyball",
    image:
      "https://images.pexels.com/photos/54123/pexels-photo-54123.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750",
  },
  {
    name: "Hockey",
    image:
      "https://images.unsplash.com/photo-1580748163493-a61bb4a4071d?w=600&auto=format&fit=crop&q=60",
  },
];

export default function Home() {
  // --------------------------------------------------
  // Duplicate sports list to create seamless
  // infinite horizontal scrolling animation
  // --------------------------------------------------
  const extendedSportsData = [...sportsData, ...sportsData];

  return (
    <section className="home-container">
      {/* ==================================================
          HERO SECTION
          Main landing area with CTA
      ================================================== */}
      <div className="hero-section">
        {/* Hero text content */}
        <div className="hero-content">
          <span className="hero-tag">
            SPORTS • EVENTS • COMMUNITY
          </span>

          <h1 className="hero-title">
            Organize & Join
            <br />
            <span className="highlight">Sports Events</span>
          </h1>

          <p className="hero-sub">
            Create tournaments, participate in matches,
            and connect with players near you.
          </p>

          {/* Call-to-action buttons */}
          <div className="hero-buttons">
            <Link
              to="/add-event"
              className="hero-btn-primary"
            >
              Create Event
            </Link>

            <Link
              to="/dashboard"
              className="hero-btn-secondary"
            >
              Explore Events
            </Link>
          </div>
        </div>

        {/* Hero illustration */}
        <div className="hero-image">
          <img src={heroImage} alt="sports hero" />
        </div>
      </div>

      {/* ==================================================
          SPORTS EXPLORER SECTION
          Animated horizontal scroll of sports
      ================================================== */}
      <h2 className="section-title explore">
        Explore Your Game
      </h2>

      <div className="sports-scroller">
        <div className="scroller-track">
          {extendedSportsData.map((sport, index) => (
            // Each sport card navigates to filtered dashboard
            <Link
              to={`/dashboard?sport=${sport.name.toLowerCase()}`}
              key={index}
              className="sport-card"
            >
              <img
                src={sport.image}
                alt={sport.name}
              />

              {/* Overlay shown on hover */}
              <div className="sport-card-overlay">
                <span className="sport-card-title">
                  {sport.name}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
