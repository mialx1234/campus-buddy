"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Navbar from "../components/Navbar";
import Link from "next/link";
import { useAuth } from "../AuthProvider";

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Something went wrong. Please try again.");
        return;
      }

      localStorage.setItem("token", data.token);

      login();
      localStorage.setItem("userId", data.user.id);
      localStorage.setItem("username", data.user.username);
      localStorage.setItem("email", data.user.email);
      localStorage.setItem("bio", data.user.bio ?? "");
      localStorage.setItem("major", data.user.major ?? "");
      localStorage.setItem("followedCourses", JSON.stringify(data.user.followedCourses ?? []));

      if (remember) {
        localStorage.setItem("rememberedEmail", email);
      } else {
        localStorage.removeItem("rememberedEmail");
      }

      router.push("/profile");
    } catch (err) {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="mt-16 flex items-center justify-center px-4 py-8 md:mt-20">
        <div className="flex w-full max-w-5xl flex-col overflow-hidden rounded-lg bg-white shadow-lg md:flex-row">
          <div className="flex flex-col items-center justify-center bg-gray-50 p-8 md:w-1/2">
            <div className="mb-4 flex items-center space-x-3">
              <div className="rounded bg-red-700 p-3">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-6 w-6 text-white"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 14l9-5-9-5-9 5 9 5z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 14l6.16-3.422A12.083 12.083 0 0112 21.5a12.083 12.083 0 01-6.16-10.922L12 14z"
                  />
                </svg>
              </div>
              <h1 className="text-2xl font-bold text-gray-900">CampusBuddy</h1>
            </div>

            <p className="mb-4 text-center text-gray-500">
              Your community-driven learning platform
            </p>

            <div className="w-full flex-1 overflow-hidden rounded-lg shadow-md">
              <Image
                src="/images/arch.jpg"
                alt="Campus"
                width={500}
                height={500}
                className="h-full w-full object-cover"
              />
            </div>
          </div>

          <div className="flex flex-col justify-center p-8 md:w-1/2">
            <h2 className="mb-2 text-2xl font-bold text-gray-900">
              Welcome back!
            </h2>
            <p className="mb-6 text-gray-500">
              Log in to access your account
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1 block text-gray-700">
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@uga.edu"
                  className="w-full rounded-lg border border-gray-300 bg-gray-100 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-red-700"
                  required
                />
              </div>

              <div>
                <label className="mb-1 block text-gray-700">Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-lg border border-gray-300 bg-gray-100 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-red-700"
                  required
                />
              </div>

              <div className="flex items-center justify-between">
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={remember}
                    onChange={() => setRemember(!remember)}
                    className="h-4 w-4 rounded border-gray-300 text-red-700"
                  />
                  <span className="text-gray-700">Remember me</span>
                </label>

                <a href="#" className="text-sm text-red-700">
                  Forgot password?
                </a>
              </div>

              {error && (
                <p className="rounded-lg bg-red-50 px-4 py-2 text-sm text-red-700">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-lg bg-red-700 py-2 font-semibold text-white transition-colors hover:bg-red-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Logging In..." : "Log In"}
              </button>
            </form>

            <p className="mt-4 text-center text-sm text-gray-500">
              Don&apos;t have an account?{" "}
              <Link
                href="/signup"
                className="font-medium text-red-700 hover:underline"
              >
                Sign Up
              </Link>
            </p>

            <hr className="my-4 border-gray-300" />

            <p className="text-center text-xs text-gray-400">
              By continuing, you agree to CampusBuddy&apos;s Terms of Service
              and Privacy Policy
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}