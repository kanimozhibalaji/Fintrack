import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { saveProfile } from "../../features/Profile/ProfileSlice";
import "./Profile.css";

function Profile() {
  const dispatch = useDispatch();

  const profile = useSelector((state) => state.profile);
  const authUser = useSelector((state) => state.auth.user);

  const [isEditing, setIsEditing] = useState(false);
  const [passwordForm, setPasswordForm] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
  const [passwordMessage, setPasswordMessage] = useState("");
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    dateOfBirth: "",
    location: "",
    profileImage: "",
  });

  // Update profile when logged-in user details arrive
  useEffect(() => {
    setFormData((previous) => ({
      ...previous,
      ...profile,
      name: authUser?.name || profile?.name || "",
      email: authUser?.email || profile?.email || "",
    }));
  }, [authUser, profile]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSave = (event) => {
    event.preventDefault();

    dispatch(saveProfile(formData)).unwrap().then(() => setIsEditing(false)).catch((error) => alert(error));
  };

  const handleCancel = () => {
    setFormData((previous) => ({
      ...previous,
      ...profile,
      name: authUser?.name || profile?.name || "",
      email: authUser?.email || profile?.email || "",
    }));

    setIsEditing(false);
  };

  const handleImageChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select a valid image.");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      alert("Image size should be less than 2 MB.");
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      setFormData((previous) => ({
        ...previous,
        profileImage: reader.result,
      }));
    };

    reader.readAsDataURL(file);
  };

  const getInitials = (name) => {
    return name
      .trim()
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word[0].toUpperCase())
      .join("");
  };

  return (
    <div className="profile-page">
      <div className="profile-heading">
        <div>
          <h1>My Profile</h1>
          <p>Manage your personal information and account details.</p>
        </div>

        {!isEditing && (
          <button
            className="profile-edit-btn"
            onClick={() => setIsEditing(true)}
          >
            Edit Profile
          </button>
        )}
      </div>

      <div className="profile-content">
        {/* PROFILE OVERVIEW */}
        <div className="profile-overview">
          <div className="profile-avatar">
            {formData.profileImage ? (
              <img src={formData.profileImage} alt="Profile" />
            ) : (
              <span>{getInitials(formData.name || "User")}</span>
            )}
          </div>

          {isEditing && (
            <label className="profile-upload-btn">
              Upload Photo
              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                hidden
              />
            </label>
          )}

          <h2>{formData.name || "Your Name"}</h2>
          <p>{formData.email || "Your email address"}</p>

          <span className="profile-member-badge">
            FinTrack Member
          </span>
        </div>

        {/* PERSONAL INFORMATION */}
        <form className="profile-form" onSubmit={handleSave}>
          <div className="profile-section-heading">
            <div>
              <h3>Personal Information</h3>
              <p>Update your personal details here.</p>
            </div>
          </div>

          <div className="profile-fields">
            <div className="profile-field">
              <label>Full Name</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                disabled={!isEditing}
                required
              />
            </div>

            <div className="profile-field">
              <label>Email Address</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                disabled={!isEditing}
                required
              />
            </div>

            <div className="profile-field">
              <label>Phone Number</label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                disabled={!isEditing}
                placeholder="Enter phone number"
              />
            </div>

            <div className="profile-field">
              <label>Date of Birth</label>
              <input
                type="date"
                name="dateOfBirth"
                value={formData.dateOfBirth}
                onChange={handleChange}
                disabled={!isEditing}
              />
            </div>

            <div className="profile-field profile-full-width">
              <label>Location</label>
              <input
                type="text"
                name="location"
                value={formData.location}
                onChange={handleChange}
                disabled={!isEditing}
                placeholder="Enter your location"
              />
            </div>
          </div>

          {isEditing && (
            <div className="profile-actions">
              <button
                type="button"
                className="profile-cancel-btn"
                onClick={handleCancel}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="profile-save-btn"
              >
                Save Changes
              </button>
            </div>
          )}
        </form>
      </div>

      <section className="profile-form" style={{ marginTop: 24, padding: 24 }}>
        <h3>Change Password</h3>
        <p>Use your current password to set a new one.</p>
        <form onSubmit={async (event) => {
          event.preventDefault(); setPasswordMessage("");
          if (passwordForm.newPassword !== passwordForm.confirmPassword) { setPasswordMessage("New passwords do not match."); return; }
          try { const { default: authService } = await import("../../Services/authService"); const result = await authService.changePassword({ currentPassword: passwordForm.currentPassword, newPassword: passwordForm.newPassword }); setPasswordMessage(result.message); setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" }); }
          catch (error) { setPasswordMessage(error.response?.data?.message || "Unable to change password."); }
        }}>
          <div className="profile-fields">
            <div className="profile-field"><label>Current password</label><input type="password" required autoComplete="current-password" value={passwordForm.currentPassword} onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })} /></div>
            <div className="profile-field"><label>New password (min. 8 characters)</label><input type="password" minLength={8} required autoComplete="new-password" value={passwordForm.newPassword} onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })} /></div>
            <div className="profile-field"><label>Confirm new password</label><input type="password" minLength={8} required autoComplete="new-password" value={passwordForm.confirmPassword} onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })} /></div>
          </div>
          {passwordMessage && <p role="status">{passwordMessage}</p>}
          <button type="submit" className="profile-save-btn" style={{ marginTop: 16 }}>Update Password</button>
        </form>
      </section>
    </div>
  );
}

export default Profile;
