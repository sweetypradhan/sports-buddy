// src/App.jsx
import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";

// ------------------------------
// Layout Components
// ------------------------------
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ScrollToTop from "./components/ScrollToTop";

// ------------------------------
// Pages for Users
// ------------------------------
import Home from "./pages/Home";
import Register from "./pages/Register";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import AddEvent from "./pages/AddEvent";
import EventDetails from "./pages/EventDetails";
import EditEvent from "./pages/EditEvent";

import Profile from "./pages/Profile";
import EditProfile from "./pages/EditProfile";
import ViewUser from "./pages/ViewUser";
import Friends from "./pages/Friends";
import UserProfile from "./pages/UserProfile";

// ------------------------------
// Pages for Admin
// ------------------------------

import AdminDashboard from "./pages/AdminDashboard";

// ------------------------------
// Chat Page
// ------------------------------
import Chat from "./pages/Chat";

function App() {
  return (
    <div className="app-root">
      {/* Scroll to top on route change */}
      <ScrollToTop />

      {/* Persistent Navbar */}
      <Navbar />

      <main className="main-content">
        <Routes>
          {/* ------------------ */}
          {/* Public Routes */}
          {/* ------------------ */}
          <Route path="/" element={<Home />} />
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login />} />

          {/* ------------------ */}
          {/* User Dashboard / Event Routes */}
          {/* ------------------ */}
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/add-event" element={<AddEvent />} />
          <Route path="/events/:id" element={<EventDetails />} />
          <Route path="/edit-event/:id" element={<EditEvent />} />

          {/* ------------------ */}
          {/* Profile / Buddy System Routes */}
          {/* ------------------ */}
          <Route path="/profile" element={<Profile />} />
          <Route path="/edit-profile" element={<EditProfile />} />
          <Route path="/friends" element={<Friends />} />
          <Route path="/user/:uid" element={<ViewUser />} />
          <Route path="/user/:userId" element={<UserProfile />} />
          <Route path="/profile/:id" element={<Profile />} />

          {/* ------------------ */}
          {/* Chat Route */}
          {/* ------------------ */}
          <Route path="/chat/:chatId" element={<Chat />} />

          {/* ------------------ */}
          {/* Admin Routes */}
          {/* ------------------ */}

          <Route path="/admin" element={<AdminDashboard />} />

          {/* ------------------ */}
          {/* 404 / Redirect */}
          {/* ------------------ */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      {/* Persistent Footer */}
      <Footer />
    </div>
  );
}

export default App;
