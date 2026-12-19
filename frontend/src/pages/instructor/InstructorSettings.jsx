import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  User,
  Lock,
  Bell,
  ShieldCheck,
  Save,
  Eye,
  EyeOff,
  LogOut,
  Mail,
  Phone,
  Calendar,
  CheckCircle,
  Briefcase,
  Globe,
  BookOpen,
} from "lucide-react";

import toast from "react-hot-toast";

import {
  changePassword,
  logout,
  updateProfile,
} from "../../services/authService.js";

import { getUser, logoutUser } from "../../redux/slices/authSlice.js";
import { clearCart } from "../../redux/slices/cartSlice.js";
import { clearWishlist } from "../../redux/slices/wishlistSlice.js";

const PasswordField = ({
  label,
  name,
  value,
  onChange,
  isVisible,
  onToggleVisibility,
  placeholder,
  inputClass,
  labelClass,
}) => (
  <div>
    <label className={labelClass}>{label}</label>

    <div className="relative">
      <input
        type={isVisible ? "text" : "password"}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        autoComplete={
          name === "oldPassword" ? "current-password" : "new-password"
        }
        required
        className={`${inputClass} pr-12`}
      />

      <button
        type="button"
        onClick={onToggleVisibility}
        aria-label={isVisible ? `Hide ${label}` : `Show ${label}`}
        className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-yellow-400"
      >
        {isVisible ? <EyeOff size={18} /> : <Eye size={18} />}
      </button>
    </div>
  </div>
);

const InstructorSettings = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const user = useSelector((state) => state.auth.user);

  const [activeTab, setActiveTab] = useState("profile");
  const [saving, setSaving] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const [showPassword, setShowPassword] = useState({
    old: false,
    new: false,
    confirm: false,
  });

  const [profile, setProfile] = useState({
    contactNumber: "",
    dateOfBirth: "",
    gender: "",
    about: "",
    headline: "",
    expertise: "",
    website: "",
    linkedin: "",
  });

  const [passwordData, setPasswordData] = useState({
    oldPassword: "",
    newPassword: "",
    confirmNewPassword: "",
  });

  const [notifications, setNotifications] = useState({
    newEnrollments: true,
    courseUpdates: true,
    studentReviews: true,
    announcements: true,
  });

  useEffect(() => {
    const details = user?.additionalDetails || user?.profile || {};

    setProfile({
      contactNumber: details.contactNumber || "",
      dateOfBirth: details.dateOfBirth
        ? new Date(details.dateOfBirth).toISOString().split("T")[0]
        : "",
      gender: details.gender || "",
      about: details.about || "",
      headline: details.headline || "",
      expertise: Array.isArray(details.expertise)
        ? details.expertise.join(", ")
        : "",
      website: details.website || "",
      linkedin: details.linkedin || "",
    });
  }, [user]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(
        "skillbridge-instructor-notifications"
      );

      if (saved) {
        setNotifications((prev) => ({
          ...prev,
          ...JSON.parse(saved),
        }));
      }
    } catch (error) {
      console.error("Could not load notifications:", error);
    }
  }, []);

  const tabs = [
    { id: "profile", label: "Profile", icon: User },
    { id: "professional", label: "Professional", icon: Briefcase },
    { id: "security", label: "Security", icon: Lock },
    { id: "notifications", label: "Notifications", icon: Bell },
    { id: "account", label: "Account", icon: ShieldCheck },
  ];

  const inputClass =
    "w-full rounded-xl border border-white/10 bg-[#17243A] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-yellow-400/50";

  const labelClass = "mb-2 block text-sm font-medium text-slate-300";

  const handleProfileChange = (e) => {
    const { name, value } = e.target;

    setProfile((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);

      const profileData = {
        contactNumber: profile.contactNumber,
        dateOfBirth: profile.dateOfBirth || null,
        gender: profile.gender,
        about: profile.about,
        headline: profile.headline,
        expertise: profile.expertise
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
        website: profile.website,
        linkedin: profile.linkedin,
      };

      await updateProfile(profileData);
      await dispatch(getUser()).unwrap();

      toast.success("Profile updated successfully!");
    } catch (error) {
      console.error("Profile update error:", error);

      toast.error(
        error?.response?.data?.message ||
          error?.message ||
          "Failed to update profile"
      );
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;

    setPasswordData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();

    if (passwordData.newPassword.length < 8) {
      toast.error("Password must be at least 8 characters long");
      return;
    }

    if (passwordData.newPassword !== passwordData.confirmNewPassword) {
      toast.error("New passwords do not match");
      return;
    }

    try {
      setChangingPassword(true);

      const response = await changePassword(passwordData);

      toast.success(response.message || "Password changed successfully!");

      setPasswordData({
        oldPassword: "",
        newPassword: "",
        confirmNewPassword: "",
      });
    } catch (error) {
      console.error("Password change error:", error);

      toast.error(
        error?.response?.data?.message || "Failed to change password"
      );
    } finally {
      setChangingPassword(false);
    }
  };

  const handleNotificationChange = (key) => {
    setNotifications((prev) => {
      const updated = {
        ...prev,
        [key]: !prev[key],
      };

      localStorage.setItem(
        "skillbridge-instructor-notifications",
        JSON.stringify(updated)
      );

      return updated;
    });

    toast.success("Notification preferences updated");
  };

  const handleLogout = async () => {
    try {
      setLoggingOut(true);

      await logout();

      dispatch(logoutUser());
      dispatch(clearCart());
      dispatch(clearWishlist());

      toast.success("Logged out successfully");

      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Logout error:", error);
      toast.error("Unable to logout. Please try again.");
    } finally {
      setLoggingOut(false);
    }
  };

  const notificationOptions = [
    {
      key: "newEnrollments",
      title: "New Student Enrollments",
      description: "Get notified when a student enrolls in your course.",
    },
    {
      key: "courseUpdates",
      title: "Course Updates",
      description: "Receive updates related to your published courses.",
    },
    {
      key: "studentReviews",
      title: "Student Reviews",
      description: "Get notified when students submit course reviews.",
    },
    {
      key: "announcements",
      title: "Platform Announcements",
      description: "Stay informed about important SkillBridge announcements.",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#172A45] via-[#14243B] to-[#111A2E] p-7 sm:p-10">
        <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full bg-yellow-400/10 blur-3xl" />

        <div className="relative z-10">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-yellow-400/20 bg-yellow-400/10 px-3 py-1.5 text-xs font-medium text-yellow-300">
            <ShieldCheck size={14} />
            Instructor Preferences
          </div>

          <h1 className="text-3xl font-bold text-white sm:text-4xl">
            Instructor <span className="text-yellow-400">Settings</span>
          </h1>

          <p className="mt-4 max-w-xl text-sm leading-7 text-slate-400 sm:text-base">
            Manage your personal information, professional profile,
            security and teaching preferences.
          </p>
        </div>
      </section>

      {/* Settings Layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[250px_1fr]">
        {/* Sidebar */}
        <aside className="h-fit rounded-2xl border border-white/10 bg-[#111A2E] p-3">
          <div className="mb-4 border-b border-white/10 px-3 py-4">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-full bg-yellow-400/10">
                {user?.image ? (
                  <img
                    src={user.image}
                    alt="Profile"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <User size={22} className="text-yellow-400" />
                )}
              </div>

              <div className="min-w-0">
                <h3 className="truncate font-semibold text-white">
                  {user?.firstName} {user?.lastName}
                </h3>

                <p className="text-xs capitalize text-yellow-400">
                  Instructor
                </p>
              </div>
            </div>
          </div>

          <nav className="space-y-1">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;

              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                    active
                      ? "bg-yellow-400 text-slate-950"
                      : "text-slate-400 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <Icon size={18} />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Main Content */}
        <main className="min-w-0 rounded-2xl border border-white/10 bg-[#111A2E] p-5 sm:p-8">
          {/* PROFILE */}
          {activeTab === "profile" && (
            <div>
              <div className="mb-8">
                <h2 className="text-xl font-bold text-white">
                  Personal Information
                </h2>
                <p className="mt-2 text-sm text-slate-400">
                  Manage your personal details and account information.
                </p>
              </div>

              <div className="mb-8 flex flex-wrap items-center gap-4 rounded-2xl border border-white/10 bg-[#17243A] p-5">
                <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-full bg-yellow-400/10">
                  {user?.image ? (
                    <img
                      src={user.image}
                      alt="Profile"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <User size={28} className="text-yellow-400" />
                  )}
                </div>

                <div>
                  <h3 className="font-semibold text-white">
                    {user?.firstName} {user?.lastName}
                  </h3>
                  <p className="mt-1 text-sm text-slate-400">{user?.email}</p>
                </div>

                <div className="ml-auto rounded-full bg-green-400/10 px-3 py-1.5 text-xs font-medium text-green-400">
                  <CheckCircle size={13} className="mr-1 inline" />
                  Active Account
                </div>
              </div>

              <form onSubmit={handleSaveProfile} className="space-y-6">
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label className={labelClass}>First Name</label>
                    <input
                      value={user?.firstName || ""}
                      readOnly
                      className={`${inputClass} cursor-not-allowed opacity-60`}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Last Name</label>
                    <input
                      value={user?.lastName || ""}
                      readOnly
                      className={`${inputClass} cursor-not-allowed opacity-60`}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Email Address</label>
                    <div className="relative">
                      <Mail
                        size={17}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
                      />
                      <input
                        value={user?.email || ""}
                        readOnly
                        className={`${inputClass} cursor-not-allowed pl-11 opacity-60`}
                      />
                    </div>
                  </div>

                  <div>
                    <label className={labelClass}>Account Type</label>
                    <input
                      value={user?.accountType || "Instructor"}
                      readOnly
                      className={`${inputClass} cursor-not-allowed capitalize opacity-60`}
                    />
                  </div>
                </div>

                <div className="border-t border-white/10 pt-6">
                  <h3 className="mb-5 font-semibold text-white">
                    Additional Details
                  </h3>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label className={labelClass}>Contact Number</label>
                      <div className="relative">
                        <Phone
                          size={17}
                          className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
                        />
                        <input
                          type="tel"
                          name="contactNumber"
                          value={profile.contactNumber}
                          onChange={handleProfileChange}
                          placeholder="Enter contact number"
                          className={`${inputClass} pl-11`}
                        />
                      </div>
                    </div>

                    <div>
                      <label className={labelClass}>Date of Birth</label>
                      <div className="relative">
                        <Calendar
                          size={17}
                          className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
                        />
                        <input
                          type="date"
                          name="dateOfBirth"
                          value={profile.dateOfBirth}
                          onChange={handleProfileChange}
                          className={`${inputClass} pl-11`}
                        />
                      </div>
                    </div>

                    <div>
                      <label className={labelClass}>Gender</label>
                      <select
                        name="gender"
                        value={profile.gender}
                        onChange={handleProfileChange}
                        className={inputClass}
                      >
                        <option value="" className="bg-[#17243A]">
                          Select gender
                        </option>
                        <option value="male" className="bg-[#17243A]">
                          Male
                        </option>
                        <option value="female" className="bg-[#17243A]">
                          Female
                        </option>
                        <option value="other" className="bg-[#17243A]">
                          Other
                        </option>
                      </select>
                    </div>
                  </div>

                  <div className="mt-5">
                    <label className={labelClass}>About Me</label>
                    <textarea
                      name="about"
                      value={profile.about}
                      onChange={handleProfileChange}
                      rows={4}
                      maxLength={500}
                      placeholder="Tell us something about yourself..."
                      className={`${inputClass} resize-none`}
                    />
                    <p className="mt-2 text-right text-xs text-slate-500">
                      {profile.about.length}/500
                    </p>
                  </div>
                </div>

                <div className="flex justify-end border-t border-white/10 pt-6">
                  <button
                    type="submit"
                    disabled={saving}
                    className="flex items-center gap-2 rounded-xl bg-yellow-400 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-yellow-300 disabled:opacity-60"
                  >
                    <Save size={17} />
                    {saving ? "Saving..." : "Save Changes"}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* PROFESSIONAL */}
          {activeTab === "professional" && (
            <div>
              <div className="mb-8">
                <h2 className="text-xl font-bold text-white">
                  Professional Information
                </h2>
                <p className="mt-2 text-sm text-slate-400">
                  Showcase your experience and expertise as an instructor.
                </p>
              </div>

              <form onSubmit={handleSaveProfile} className="space-y-6">
                <div>
                  <label className={labelClass}>Professional Headline</label>
                  <input
                    type="text"
                    name="headline"
                    value={profile.headline}
                    onChange={handleProfileChange}
                    maxLength={100}
                    placeholder="Full Stack Developer | MERN Stack Instructor"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Areas of Expertise</label>
                  <div className="relative">
                    <BookOpen
                      size={17}
                      className="absolute left-4 top-4 text-slate-500"
                    />
                    <input
                      type="text"
                      name="expertise"
                      value={profile.expertise}
                      onChange={handleProfileChange}
                      placeholder="JavaScript, React, Node.js, MongoDB"
                      className={`${inputClass} pl-11`}
                    />
                  </div>
                  <p className="mt-2 text-xs text-slate-500">
                    Separate multiple skills using commas.
                  </p>
                </div>

                <div className="border-t border-white/10 pt-6">
                  <h3 className="mb-5 font-semibold text-white">
                    Social Profiles
                  </h3>

                  <div className="space-y-5">
                    <div>
                      <label className={labelClass}>Personal Website</label>
                      <div className="relative">
                        <Globe
                          size={17}
                          className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
                        />
                        <input
                          type="url"
                          name="website"
                          value={profile.website}
                          onChange={handleProfileChange}
                          placeholder="https://yourwebsite.com"
                          className={`${inputClass} pl-11`}
                        />
                      </div>
                    </div>

                    <div>
                      <label className={labelClass}>LinkedIn Profile</label>
                      <div className="relative">
                        <Globe
                          size={17}
                          className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
                        />
                        <input
                          type="url"
                          name="linkedin"
                          value={profile.linkedin}
                          onChange={handleProfileChange}
                          placeholder="https://linkedin.com/in/your-profile"
                          className={`${inputClass} pl-11`}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end border-t border-white/10 pt-6">
                  <button
                    type="submit"
                    disabled={saving}
                    className="flex items-center gap-2 rounded-xl bg-yellow-400 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-yellow-300 disabled:opacity-60"
                  >
                    <Save size={17} />
                    {saving ? "Saving..." : "Save Professional Details"}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* SECURITY */}
          {activeTab === "security" && (
            <div>
              <div className="mb-8">
                <h2 className="text-xl font-bold text-white">
                  Account Security
                </h2>
                <p className="mt-2 text-sm text-slate-400">
                  Keep your account secure by using a strong password.
                </p>
              </div>

              <div className="mb-8 flex items-center gap-4 rounded-2xl border border-green-400/20 bg-green-400/5 p-5">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-400/10">
                  <ShieldCheck size={24} className="text-green-400" />
                </div>
                <div>
                  <h3 className="font-semibold text-white">
                    Password Protection
                  </h3>
                  <p className="mt-1 text-sm text-slate-400">
                    Update your password regularly to protect your account.
                  </p>
                </div>
              </div>

              <form
                onSubmit={handleChangePassword}
                className="max-w-xl space-y-5"
              >
                <PasswordField
                  label="Current Password"
                  name="oldPassword"
                  value={passwordData.oldPassword}
                  isVisible={showPassword.old}
                  placeholder="Enter current password"
                  onChange={handlePasswordChange}
                  onToggleVisibility={() =>
                    setShowPassword((prev) => ({
                      ...prev,
                      old: !prev.old,
                    }))
                  }
                  inputClass={inputClass}
                  labelClass={labelClass}
                />

                <PasswordField
                  label="New Password"
                  name="newPassword"
                  value={passwordData.newPassword}
                  isVisible={showPassword.new}
                  placeholder="Enter new password"
                  onChange={handlePasswordChange}
                  onToggleVisibility={() =>
                    setShowPassword((prev) => ({
                      ...prev,
                      new: !prev.new,
                    }))
                  }
                  inputClass={inputClass}
                  labelClass={labelClass}
                />

                <PasswordField
                  label="Confirm New Password"
                  name="confirmNewPassword"
                  value={passwordData.confirmNewPassword}
                  isVisible={showPassword.confirm}
                  placeholder="Confirm new password"
                  onChange={handlePasswordChange}
                  onToggleVisibility={() =>
                    setShowPassword((prev) => ({
                      ...prev,
                      confirm: !prev.confirm,
                    }))
                  }
                  inputClass={inputClass}
                  labelClass={labelClass}
                />

                <p className="text-xs text-slate-500">
                  Your new password must contain at least 8 characters.
                </p>

                <button
                  type="submit"
                  disabled={changingPassword}
                  className="flex items-center gap-2 rounded-xl bg-yellow-400 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-yellow-300 disabled:opacity-60"
                >
                  <Lock size={17} />
                  {changingPassword ? "Updating..." : "Update Password"}
                </button>
              </form>

              <div className="mt-8 max-w-xl rounded-2xl border border-white/10 bg-[#17243A] p-5 sm:p-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-yellow-400/15 bg-yellow-400/10">
                      <ShieldCheck size={20} className="text-yellow-400" />
                    </div>

                    <div>
                      <h3 className="font-semibold text-white">
                        Can't remember your current password?
                      </h3>
                      <p className="mt-1 max-w-sm text-sm leading-6 text-slate-400">
                        Reset it using your registered email address. We'll guide you through a secure verification process.
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => navigate("/forgot-password")}
                    className="inline-flex shrink-0 items-center justify-center rounded-xl border border-yellow-400/30 bg-yellow-400/10 px-4 py-2.5 text-sm font-semibold text-yellow-400 transition hover:border-yellow-400 hover:bg-yellow-400 hover:text-slate-950 focus:outline-none focus:ring-2 focus:ring-yellow-400/50 focus:ring-offset-2 focus:ring-offset-[#17243A]"
                  >
                    Reset password
                    <span aria-hidden="true" className="ml-2">→</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* NOTIFICATIONS */}
          {activeTab === "notifications" && (
            <div>
              <div className="mb-8">
                <h2 className="text-xl font-bold text-white">
                  Notification Preferences
                </h2>
                <p className="mt-2 text-sm text-slate-400">
                  Choose which instructor updates you want to receive.
                </p>
              </div>

              <div className="space-y-4">
                {notificationOptions.map((item) => (
                  <div
                    key={item.key}
                    className="flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#17243A] p-5"
                  >
                    <div>
                      <h3 className="font-semibold text-white">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-sm text-slate-400">
                        {item.description}
                      </p>
                    </div>

                    <button
                      type="button"
                      role="switch"
                      aria-checked={notifications[item.key]}
                      onClick={() => handleNotificationChange(item.key)}
                      className={`relative h-6 w-11 shrink-0 rounded-full transition ${
                        notifications[item.key]
                          ? "bg-yellow-400"
                          : "bg-slate-600"
                      }`}
                    >
                      <span
                        className={`absolute top-1 h-4 w-4 rounded-full bg-white transition ${
                          notifications[item.key] ? "left-6" : "left-1"
                        }`}
                      />
                    </button>
                  </div>
                ))}
              </div>

              <p className="mt-5 text-xs text-slate-500">
                These preferences are currently stored locally in this
                browser. They do not automatically control server-side
                email or push notifications.
              </p>
            </div>
          )}

          {/* ACCOUNT */}
          {activeTab === "account" && (
            <div>
              <div className="mb-8">
                <h2 className="text-xl font-bold text-white">
                  Account Management
                </h2>
                <p className="mt-2 text-sm text-slate-400">
                  Manage your SkillBridge instructor account.
                </p>
              </div>

              <div className="space-y-5">
                <div className="rounded-2xl border border-white/10 bg-[#17243A] p-5">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-yellow-400/10">
                      <User size={21} className="text-yellow-400" />
                    </div>
                    <div>
                      <p className="text-sm text-slate-400">Account Name</p>
                      <p className="mt-1 font-semibold text-white">
                        {user?.firstName} {user?.lastName}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-white/10 bg-[#17243A] p-5">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-yellow-400/10">
                      <Mail size={21} className="text-yellow-400" />
                    </div>
                    <div>
                      <p className="text-sm text-slate-400">
                        Registered Email
                      </p>
                      <p className="mt-1 font-semibold text-white">
                        {user?.email}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-white/10 bg-[#17243A] p-5">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-yellow-400/10">
                      <Briefcase size={21} className="text-yellow-400" />
                    </div>
                    <div>
                      <p className="text-sm text-slate-400">Account Type</p>
                      <p className="mt-1 font-semibold capitalize text-white">
                        {user?.accountType || "Instructor"}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-red-400/20 bg-red-400/5 p-5">
                  <h3 className="font-semibold text-white">
                    Sign out of SkillBridge
                  </h3>
                  <p className="mt-2 text-sm text-slate-400">
                    You will need to log in again to access your account.
                  </p>

                  <button
                    onClick={handleLogout}
                    disabled={loggingOut}
                    className="mt-5 flex items-center gap-2 rounded-xl bg-red-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-600 disabled:opacity-60"
                  >
                    <LogOut size={17} />
                    {loggingOut ? "Logging out..." : "Logout"}
                  </button>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default InstructorSettings;