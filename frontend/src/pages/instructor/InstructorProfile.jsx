
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  CalendarDays,
  Edit,
  Mail,
  Phone,
  UserRound,
  X,
  Save,
  Loader2,
} from "lucide-react";
import toast from "react-hot-toast";

import { updateProfile } from "../../services/profileService";
import { setUser } from "../../redux/slices/authSlice";

const InstructorProfile = () => {
  const dispatch = useDispatch();

  const { user } = useSelector((state) => state.auth);

  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const [formData, setFormData] = useState({
    about: "",
    contactNumber: "",
    gender: "",
    dateOfBirth: "",
  });

  const profile = user?.additionalDetails || {};

  // Populate form whenever the user data changes
  useEffect(() => {
    setFormData({
      about: profile.about || "",
      contactNumber: profile.contactNumber || "",
      gender: profile.gender || "",
      dateOfBirth: profile.dateOfBirth
        ? String(profile.dateOfBirth).slice(0, 10)
        : "",
    });
  }, [user]);

  const fullName = [user?.firstName, user?.lastName]
    .filter(Boolean)
    .join(" ");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleCancel = () => {
    setFormData({
      about: profile.about || "",
      contactNumber: profile.contactNumber || "",
      gender: profile.gender || "",
      dateOfBirth: profile.dateOfBirth
        ? String(profile.dateOfBirth).slice(0, 10)
        : "",
    });

    setIsEditing(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.about.length > 500) {
      toast.error("About section cannot exceed 500 characters");
      return;
    }

    if (!formData.contactNumber.trim()) {
      toast.error("Contact number is required");
      return;
    }

    if (!formData.gender) {
      toast.error("Please select your gender");
      return;
    }

    if (!formData.dateOfBirth) {
      toast.error("Date of birth is required");
      return;
    }

    try {
      setIsSaving(true);

      const response = await updateProfile(formData);

      if (!response.success) {
        throw new Error(
          response.message || "Failed to update profile"
        );
      }

      // Merge updated profile details into the existing Redux user
      dispatch(
        setUser({
          ...user,
          additionalDetails: {
            ...profile,
            ...response.data,
          },
        })
      );

      toast.success("Profile updated successfully!");

      setIsEditing(false);
    } catch (error) {
      console.error("Update profile failed:", error);

      toast.error(
        error.response?.data?.message ||
          error.message ||
          "Unable to update profile"
      );
    } finally {
      setIsSaving(false);
    }
  };

  const formattedDate = (date) => {
    if (!date) return "Not provided";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Not provided";
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    });
  };

  const inputClass =
    "w-full rounded-xl border border-slate-700 bg-[#080F1D] px-4 py-3 text-sm text-white outline-none transition focus:border-yellow-400";

  const labelClass =
    "mb-2 block text-sm font-medium text-slate-300";

  return (
    <div className="mx-auto max-w-5xl">

      {/* Page heading */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold">My Profile</h1>

        <p className="mt-2 text-sm text-slate-400">
          Manage your personal information and instructor profile.
        </p>
      </div>

      {/* Profile summary */}
      <section className="mb-7 rounded-2xl border border-slate-800 bg-[#111A2E] p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-5">

          <div className="flex items-center gap-4">
            {user?.image ? (
              <img
                src={user.image}
                alt="Profile"
                className="h-16 w-16 rounded-full object-cover"
              />
            ) : (
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-yellow-400 text-xl font-bold text-slate-950">
                {user?.firstName?.[0] || "I"}
              </div>
            )}

            <div>
              <h2 className="text-lg font-bold">
                {fullName || "Instructor"}
              </h2>

              <p className="mt-1 text-sm text-slate-400">
                {user?.email}
              </p>

              <span className="mt-2 inline-block rounded-full bg-yellow-400/10 px-3 py-1 text-xs font-medium capitalize text-yellow-400">
                {user?.accountType}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsEditing((prev) => !prev)}
            className="flex items-center gap-2 rounded-lg bg-yellow-400 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-yellow-300"
          >
            {isEditing ? <X size={16} /> : <Edit size={16} />}
            {isEditing ? "Close Editor" : "Edit Profile"}
          </button>
        </div>
      </section>

      {/* Edit form */}
      {isEditing && (
        <section className="mb-7 rounded-2xl border border-yellow-400/20 bg-[#111A2E] p-6 sm:p-8">

          <div className="mb-7">
            <h2 className="text-xl font-semibold">
              Edit Profile Information
            </h2>

            <p className="mt-2 text-sm text-slate-400">
              Update your personal details below.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">

            {/* About */}
            <div>
              <label htmlFor="about" className={labelClass}>
                About
              </label>

              <textarea
                id="about"
                name="about"
                rows={4}
                maxLength={500}
                value={formData.about}
                onChange={handleChange}
                placeholder="Write something about yourself..."
                className={`${inputClass} resize-y`}
              />

              <p className="mt-2 text-right text-xs text-slate-500">
                {formData.about.length}/500
              </p>
            </div>

            {/* Contact number */}
            <div>
              <label
                htmlFor="contactNumber"
                className={labelClass}
              >
                Contact Number
              </label>

              <div className="relative">
                <Phone
                  size={17}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
                />

                <input
                  id="contactNumber"
                  type="tel"
                  name="contactNumber"
                  value={formData.contactNumber}
                  onChange={handleChange}
                  placeholder="Enter contact number"
                  className={`${inputClass} pl-11`}
                  required
                />
              </div>
            </div>

            {/* Gender */}
            <div>
              <label htmlFor="gender" className={labelClass}>
                Gender
              </label>

              <select
                id="gender"
                name="gender"
                value={formData.gender}
                onChange={handleChange}
                className={inputClass}
                required
              >
                <option value="" disabled>
                  Select gender
                </option>

                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>

            {/* Date of birth */}
            <div>
              <label
                htmlFor="dateOfBirth"
                className={labelClass}
              >
                Date of Birth
              </label>

              <div className="relative">
                <CalendarDays
                  size={17}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
                />

                <input
                  id="dateOfBirth"
                  type="date"
                  name="dateOfBirth"
                  value={formData.dateOfBirth}
                  onChange={handleChange}
                  max={new Date().toLocaleDateString("en-CA")}
                  className={`${inputClass} pl-11`}
                  required
                />
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col-reverse justify-end gap-3 border-t border-slate-800 pt-6 sm:flex-row">

              <button
                type="button"
                onClick={handleCancel}
                disabled={isSaving}
                className="rounded-xl border border-slate-700 px-6 py-3 text-sm font-semibold text-slate-300 transition hover:bg-slate-800 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={isSaving}
                className="flex items-center justify-center gap-2 rounded-xl bg-yellow-400 px-6 py-3 text-sm font-bold text-slate-950 transition hover:bg-yellow-300 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isSaving ? (
                  <>
                    <Loader2 size={17} className="animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save size={17} />
                    Save Changes
                  </>
                )}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Profile information */}
      <section className="mb-7 rounded-2xl border border-slate-800 bg-[#111A2E] p-6 sm:p-8">

        <div className="mb-6 flex items-center justify-between">
          <h2 className="font-semibold">About</h2>

          <button
            type="button"
            onClick={() => setIsEditing(true)}
            className="text-sm font-medium text-yellow-400 hover:text-yellow-300"
          >
            Edit
          </button>
        </div>

        <p className="text-sm leading-7 text-slate-400">
          {profile.about || "Write something about yourself."}
        </p>
      </section>

      {/* Personal details */}
      <section className="rounded-2xl border border-slate-800 bg-[#111A2E] p-6 sm:p-8">

        <div className="mb-7 flex items-center justify-between">
          <h2 className="font-semibold">Personal Details</h2>

          <button
            type="button"
            onClick={() => setIsEditing(true)}
            className="text-sm font-medium text-yellow-400 hover:text-yellow-300"
          >
            Edit
          </button>
        </div>

        <div className="grid gap-7 sm:grid-cols-2">

          <div>
            <p className="text-xs text-slate-500">First Name</p>
            <p className="mt-2 text-sm">{user?.firstName || "Not provided"}</p>
          </div>

          <div>
            <p className="text-xs text-slate-500">Last Name</p>
            <p className="mt-2 text-sm">{user?.lastName || "Not provided"}</p>
          </div>

          <div>
            <p className="text-xs text-slate-500">Email Address</p>
            <p className="mt-2 flex items-center gap-2 break-all text-sm">
              <Mail size={15} className="shrink-0 text-slate-500" />
              {user?.email || "Not provided"}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-500">Contact Number</p>
            <p className="mt-2 flex items-center gap-2 text-sm">
              <Phone size={15} className="shrink-0 text-slate-500" />
              {profile.contactNumber || "Not provided"}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-500">Gender</p>
            <p className="mt-2 flex items-center gap-2 text-sm">
              <UserRound size={15} className="shrink-0 text-slate-500" />
              {profile.gender || "Not provided"}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-500">Date of Birth</p>
            <p className="mt-2 flex items-center gap-2 text-sm">
              <CalendarDays size={15} className="shrink-0 text-slate-500" />
              {formattedDate(profile.dateOfBirth)}
            </p>
          </div>

        </div>
      </section>
    </div>
  );
};

export default InstructorProfile;
