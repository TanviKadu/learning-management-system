import { useState } from "react";

import { useAuth } from "../context/AuthContext";
import api from "../services/api";

export default function Profile() {
  const { user, setUser } = useAuth();

  const [name, setName] = useState(user?.name || "");
  const [bio, setBio] = useState(user?.bio || "");

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function saveProfile(e) {
    e.preventDefault();

    try {
      setLoading(true);

      const res = await api.put("/users/profile", {
        name,
        bio,
      });

      setUser(res.data);

      localStorage.setItem(
        "user",
        JSON.stringify(res.data)
      );

      setMessage("Profile updated successfully");
    } catch (error) {
      setMessage("Failed to update profile");
    } finally {
      setLoading(false);
    }
  }

  async function uploadImage(e) {
    try {
      const file = e.target.files[0];

      if (!file) return;

      const data = new FormData();

      data.append("file", file);

      await api.post("/users/profile/image", data, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      const res = await api.get("/auth/me");

      setUser(res.data);

      localStorage.setItem(
        "user",
        JSON.stringify(res.data)
      );

      setMessage("Profile image uploaded");
    } catch (error) {
      setMessage("Image upload failed");
    }
  }

  return (
    <div className="animate-fade-up">
      <form
        onSubmit={saveProfile}
        className="surface mx-auto max-w-2xl space-y-5 p-8"
      >
        <div>
          <span className="eyebrow">Account</span>

          <h1 className="mt-2 text-3xl font-black text-slate-950 dark:text-white">
            Update Profile
          </h1>
        </div>

        {message && (
          <div className="rounded-xl border border-green-200 bg-green-50 p-3 text-sm font-semibold text-green-700">
            {message}
          </div>
        )}

        <div className="flex flex-col items-center gap-4">
          <img
            src={
              user?.profile_image
                ? `http://127.0.0.1:8000${user.profile_image}`
                : "https://ui-avatars.com/api/?name=" +
                  encodeURIComponent(name || "User")
            }
            alt="Profile"
            className="h-32 w-32 rounded-full object-cover ring-4 ring-cyan-400 shadow-xl"
          />

          <label className="btn-secondary cursor-pointer">
            Upload Image

            <input
              type="file"
              className="hidden"
              onChange={uploadImage}
            />
          </label>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">
            Full Name
          </label>

          <input
            type="text"
            className="input"
            placeholder="Enter your name"
            value={name}
            onChange={(e) =>
              setName(e.target.value)
            }
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">
            Bio
          </label>

          <textarea
            rows="4"
            className="input"
            placeholder="Write something about yourself"
            value={bio}
            onChange={(e) =>
              setBio(e.target.value)
            }
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="btn-primary w-full"
        >
          {loading ? "Saving..." : "Save Profile"}
        </button>
      </form>
    </div>
  );
}