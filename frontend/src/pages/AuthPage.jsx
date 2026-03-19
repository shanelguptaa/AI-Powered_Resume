import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import { AlertCircle, Loader2, Lock, Mail, User } from "lucide-react";

/*
AUTH HOOK
Handles localStorage authentication
*/

const useAuth = () => {
  const login = (userData, token) => {
    localStorage.setItem("ats_user", JSON.stringify(userData));
    localStorage.setItem("ats_token", token);
  };

  const logout = () => {
    localStorage.removeItem("ats_user");
    localStorage.removeItem("ats_token");
    window.location.href = "/login";
  };

  return { login, logout };
};

const AuthPage = ({ type }) => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Backend URL
  const API_BASE_URL =
    import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const endpoint =
        type === "signup" ? "/api/auth/signup" : "/api/auth/login";

      const payload =
        type === "signup"
          ? { name, email, password }
          : { email, password };

      const response = await axios.post(
        `${API_BASE_URL}${endpoint}`,
        payload,
        {
          headers: {
            "Content-Type": "application/json"
          }
        }
      );

      const userData = response.data.user;
      const token = response.data.access_token;

      if (!token) {
        throw new Error("Token not received from server.");
      }

      login(userData, token);

      navigate("/dashboard");
    } catch (err) {
      console.error("Auth error:", err);

      if (!err.response) {
        setError(
          `Cannot connect to backend (${API_BASE_URL}). Make sure FastAPI is running.`
        );
      } else {
        setError(
          err.response?.data?.detail ||
            err.response?.data?.message ||
            "Authentication failed."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen pt-32 pb-20 flex items-center justify-center px-4 bg-[#F9FBFC] dark:bg-slate-950">

      <div className="bg-white dark:bg-slate-900 p-10 rounded-[2.5rem] shadow-2xl max-w-md w-full border border-slate-100 dark:border-slate-800">

        <h2 className="text-3xl font-black text-center text-slate-900 dark:text-white mb-2 uppercase">
          {type === "login" ? "Welcome Back" : "Join ATSBoost"}
        </h2>

        <p className="text-center text-slate-500 text-xs font-bold uppercase tracking-widest mb-10">
          {type === "login"
            ? "Enter credentials to access dashboard"
            : "Create an account to start optimizing"}
        </p>

        {error && (
          <div className="bg-red-50 text-red-600 p-4 rounded-2xl mb-8 text-xs font-bold border flex gap-2 items-start">
            <AlertCircle size={18} />
            {error}
          </div>
        )}

        <form className="space-y-5" onSubmit={handleSubmit}>

          {type === "signup" && (
            <div className="relative">
              <User
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                size={18}
              />

              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full border-2 rounded-2xl py-4 pl-12 pr-4"
                placeholder="Full Name"
              />
            </div>
          )}

          <div className="relative">
            <Mail
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              size={18}
            />

            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border-2 rounded-2xl py-4 pl-12 pr-4"
              placeholder="Email Address"
            />
          </div>

          <div className="relative">
            <Lock
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              size={18}
            />

            <input
              type="password"
              required
              minLength="6"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border-2 rounded-2xl py-4 pl-12 pr-4"
              placeholder="Password"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#2F9F8F] hover:bg-[#1F6F64] text-white py-4 rounded-2xl font-black uppercase flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {loading ? (
              <Loader2 className="animate-spin" size={20} />
            ) : type === "login" ? (
              "Sign In"
            ) : (
              "Create Account"
            )}
          </button>

        </form>

        <div className="mt-8 text-center border-t pt-6">
          <p className="text-xs font-bold text-slate-400 uppercase">
            {type === "login"
              ? "Don't have an account?"
              : "Already have an account?"}

            <Link
              to={type === "login" ? "/signup" : "/login"}
              className="ml-2 text-[#2F9F8F]"
            >
              {type === "login" ? "Sign Up" : "Log In"}
            </Link>
          </p>
        </div>

      </div>
    </div>
  );
};

export default AuthPage;