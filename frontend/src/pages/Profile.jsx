
import { useEffect, useState } from "react";

import {
  getUserProfile,
  updateUserProfile
} from "../services/profileService";

function Profile() {
  const [profile, setProfile] = useState({
    username: "",
    email: "",
    phone: ""
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Fetch logged-in user's profile
  useEffect(() => {
    async function fetchProfile() {
      try {
        const data = await getUserProfile();

        setProfile({
          username: data.username || "",
          email: data.email || "",
          phone: data.phone || ""
        });

      } catch (error) {
        console.error("Profile Fetch Error:", error);
        alert("Unable to load profile!");

      } finally {
        setLoading(false);
      }
    }

    fetchProfile();
  }, []);

  // Update profile
  async function handleUpdate(e) {
    e.preventDefault();

    try {
      setSaving(true);

      const response = await updateUserProfile({
        username: profile.username,
        email: profile.email,
        phone: profile.phone
      });

      // Backend returns profile inside response.data
      const updatedProfile = response.data;

      setProfile({
        username: updatedProfile.username || "",
        email: updatedProfile.email || "",
        phone: updatedProfile.phone || ""
      });

      alert(
        response.message || "Profile Updated Successfully!"
      );

    } catch (error) {
      console.error(
        "Profile Update Error:",
        error.response?.data || error.message
      );

      const errorData = error.response?.data;

      if (errorData?.phone) {
        alert("Phone: " + errorData.phone[0]);
      } else {
        alert(
          errorData?.message || "Profile update failed!"
        );
      }

    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <h2>Loading Profile...</h2>;
  }

  return (
    <div className="profile-container">
      <h1>My Profile</h1>

      <p>View and update your RideNow account details.</p>

      <form onSubmit={handleUpdate}>
        <label>Username</label>

        <input
          type="text"
          value={profile.username}
          onChange={(e) =>
            setProfile({
              ...profile,
              username: e.target.value
            })
          }
          required
        />

        <label>Email</label>

        <input
          type="email"
          value={profile.email}
          onChange={(e) =>
            setProfile({
              ...profile,
              email: e.target.value
            })
          }
          required
        />

        <label>Phone Number</label>

        <input
          type="tel"
          value={profile.phone}
          onChange={(e) =>
            setProfile({
              ...profile,
              phone: e.target.value
            })
          }
        />

        <button type="submit" disabled={saving}>
          {saving ? "Updating..." : "Update Profile"}
        </button>
      </form>
    </div>
  );
}

export default Profile;
