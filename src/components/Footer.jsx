// src/components/Footer.jsx
import React from "react";
import { FaFootballBall, FaInstagram, FaFacebook, FaTwitter } from "react-icons/fa";
import "./Footer.css";

/**
 * Footer Component
 * Displays site information, navigation links, social media icons, and copyright notice.
 */
export default function Footer() {
  return (
    <footer className="footer">
      
      {/* Top Section: Branding */}
      <div className="footer-top">
        {/* Football icon for branding */}
        <FaFootballBall className="footer-icon" />
        {/* Site name */}
        <h2>SportsBuddy</h2>
        {/* Tagline */}
        <p>Connecting players, building teams, and creating winning moments.</p>
      </div>

      {/* Middle Section: Links */}
      <div className="footer-links">
        
        {/* Explore Links */}
        <div>
          <h4>Explore</h4>
          <a href="/events">Find Events</a>
          <a href="/players">Players Near You</a>
          <a href="/sports">Sports Categories</a>
        </div>

        {/* Support Links */}
        <div>
          <h4>Support</h4>
          <a href="/contact">Contact Us</a>
          <a href="/help">Help Center</a>
          <a href="/privacy">Privacy Policy</a>
        </div>

        {/* Social Media Links */}
        <div>
          <h4>Follow Us</h4>
          <div className="social-icons">
            <a href="https://instagram.com" target="_blank" rel="noreferrer">
              <FaInstagram />
            </a>
            <a href="https://facebook.com" target="_blank" rel="noreferrer">
              <FaFacebook />
            </a>
            <a href="https://twitter.com" target="_blank" rel="noreferrer">
              <FaTwitter />
            </a>
          </div>
        </div>
      </div>

      {/* Bottom Section: Copyright */}
      <div className="footer-bottom">
        <p>© {new Date().getFullYear()} SportsBuddy • Play More, Connect More.</p>
      </div>
    </footer>
  );
}
