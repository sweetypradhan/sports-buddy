// src/pages/EditProfile.jsx

// React hooks for state management and lifecycle
import React, { useEffect, useState } from "react";

// Firebase Auth & Firestore utilities
import { auth, db, timestamp } from "../services/firebase";
import { doc, getDoc, updateDoc } from "firebase/firestore";

// React Router navigation hook
import { useNavigate } from "react-router-dom";

// Component-specific styles
import "./EditProfile.css";

export default function EditProfile() {
  // Currently logged-in user
  const user = auth.currentUser;

  // Used to redirect after saving or canceling
  const navigate = useNavigate();

  // ----------------------------------------------------
  // Form state (controlled inputs)
  // ----------------------------------------------------
  const [form, setForm] = useState({
    name: "",
    city: "",
    area: "",
    bio: "",
    sport: "",
    profilePicUrl: "",
  });

  // Holds the newly selected image file
  const [file, setFile] = useState(null);

  // Image preview URL (existing or newly selected)
  const [previewUrl, setPreviewUrl] = useState(null);

  // Loading state for submit button
  const [loading, setLoading] = useState(false);

  // ----------------------------------------------------
  // Load user profile data on component mount
  // ----------------------------------------------------
  useEffect(() => {
    if (!user) return;

    const loadProfile = async () => {
      // Fetch user document from Firestore
      const snap = await getDoc(doc(db, "users", user.uid));

      if (snap.exists()) {
        const data = snap.data();

        // Populate form fields with existing user data
        setForm({
          name: data.name || "",
          city: data.city || "",
          area: data.area || "",
          bio: data.bio || "",
          sport: data.sport || "",
          profilePicUrl: data.profilePic || "",
        });

        // Show existing profile picture as preview
        if (data.profilePic) {
          setPreviewUrl(data.profilePic);
        }
      }
    };

    loadProfile();
  }, [user]);

  // ----------------------------------------------------
  // Handle text/select input changes
  // ----------------------------------------------------
  const handleChange = (e) =>
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));

  // ----------------------------------------------------
  // Handle profile image selection + preview
  // ----------------------------------------------------
  const handleFile = (e) => {
    const selectedFile = e.target.files[0];

    if (selectedFile) {
      setFile(selectedFile);

      // Create a temporary local URL for image preview
      setPreviewUrl(URL.createObjectURL(selectedFile));
    }
  };

  // ----------------------------------------------------
  // Handle form submission (Update profile)
  // ----------------------------------------------------
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      let profileUrl = form.profilePicUrl;

      // Upload image to Cloudinary if a new file is selected
      if (file) {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("upload_preset", "sports-profiles");

        const response = await fetch(
          "https://api.cloudinary.com/v1_1/dndxcgcpt/image/upload",
          {
            method: "POST",
            body: formData,
          }
        );

        const data = await response.json();

        if (!data.secure_url) {
          throw new Error("Image upload failed");
        }

        profileUrl = data.secure_url;
      }

      // Update user profile document in Firestore
      await updateDoc(doc(db, "users", user.uid), {
        name: form.name,
        city: form.city,
        area: form.area,
        bio: form.bio,
        sport: form.sport,
        profilePic: profileUrl,
        updatedAt: timestamp(),
      });

      // Redirect to profile page after successful update
      navigate("/profile");
    } catch (err) {
      console.error(err);
      alert("Failed to update profile: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  // ----------------------------------------------------
  // UI states
  // ----------------------------------------------------
  if (!user) return <p className="loading-text">Please login.</p>;

  // ----------------------------------------------------
  // Edit Profile UI
  // ----------------------------------------------------
  return (
    <div className="edit-profile-container">
      <form className="edit-profile-card" onSubmit={handleSubmit}>
        <div className="form-content">

          {/* -------- Left: Form Fields -------- */}
          <div className="form-fields">
            <h2 className="form-title">Edit Profile</h2>

            <div className="field-group">
              <label htmlFor="name">Full name</label>
              <input
                id="name"
                name="name"
                value={form.name}
                onChange={handleChange}
              />
            </div>

            <div className="field-group-inline">
              <div className="field-group">
                <label htmlFor="city">City</label>
                <input
                  id="city"
                  name="city"
                  value={form.city}
                  onChange={handleChange}
                />
              </div>

              <div className="field-group">
                <label htmlFor="area">Area</label>
                <input
                  id="area"
                  name="area"
                  value={form.area}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="field-group">
              <label htmlFor="sport">Favorite sport</label>
              <select
                id="sport"
                name="sport"
                value={form.sport}
                onChange={handleChange}
              >
                <option value="">Select sport</option>
                <option>Cricket</option>
                <option>Football</option>
                <option>Badminton</option>
                <option>Basketball</option>
                <option>Tennis</option>
                <option>Volleyball</option>
              </select>
            </div>

            <div className="field-group">
              <label htmlFor="bio">Bio</label>
              <textarea
                id="bio"
                name="bio"
                value={form.bio}
                onChange={handleChange}
                rows="5"
              />
            </div>
          </div>

          {/* -------- Right: Avatar Upload -------- */}
          <div className="avatar-column">
            <div className="avatar-preview-wrapper">
              <img
                src={previewUrl || "/default-avatar.png"}
                alt="Avatar Preview"
                className="avatar-preview"
              />

              <label htmlFor="file-upload" className="avatar-change-overlay">
                <span>Change Photo</span>
              </label>

              <input
                id="file-upload"
                type="file"
                accept="image/*"
                onChange={handleFile}
                style={{ display: "none" }}
              />
            </div>
          </div>
        </div>

        {/* -------- Form Actions -------- */}
        <div className="form-actions">
          <button
            type="button"
            className="btn secondary"
            onClick={() => navigate("/profile")}
          >
            Cancel
          </button>

          <button
            className="btn primary"
            type="submit"
            disabled={loading}
          >
            {loading ? (
              <>
                <div className="spinner"></div> Saving...
              </>
            ) : (
              "Save Changes"
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
