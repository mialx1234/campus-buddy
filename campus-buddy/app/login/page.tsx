"use client";

import { useState } from "react";
import Image from "next/image";
import Navbar from "../components/Navbar.tsx"; // adjust path if needed
import Link from "next/link";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log("Login:", { email, password, remember });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="flex items-center justify-center px-4 py-8 mt-16 md:mt-20">
        <div className="flex flex-col md:flex-row bg-white shadow-lg rounded-lg overflow-hidden w-full max-w-5xl">

          {/* Left side */}
          <div className="md:w-1/2 p-8 flex flex-col items-center justify-center bg-gray-50">
            <div className="flex items-center space-x-3 mb-4">
              <div className="bg-red-700 p-3 rounded">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-6 w-6 text-white"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l6.16-3.422A12.083 12.083 0 0112 21.5a12.083 12.083 0 01-6.16-10.922L12 14z" />
                </svg>
              </div>
              <h1 className="text-2xl font-bold text-gray-900">CampusBuddy</h1>
            </div>
            <p className="text-gray-500 mb-4 text-center">Your community-driven learning platform</p>

            <div className="w-full flex-1 rounded-lg overflow-hidden shadow-md">
              <Image src="/images/arch.jpg" alt="Campus" width={500} height={500} className="object-cover w-full h-full" />
            </div>
          </div>

          {/* Right side */}
          <div className="md:w-1/2 p-8 flex flex-col justify-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Welcome back!</h2>
            <p className="text-gray-500 mb-6">Log in to access your account</p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-gray-700 mb-1">Email Address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@uga.edu"
                  className="w-full px-4 py-2 rounded-lg border border-gray-300 bg-gray-100 focus:outline-none focus:ring-2 focus:ring-red-700"
                  required
                />
              </div>

              <div>
                <label className="block text-gray-700 mb-1">Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-4 py-2 rounded-lg border border-gray-300 bg-gray-100 focus:outline-none focus:ring-2 focus:ring-red-700"
                  required
                />
              </div>

              <div className="flex items-center justify-between">
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={remember}
                    onChange={() => setRemember(!remember)}
                    className="h-4 w-4 text-red-700 border-gray-300 rounded"
                  />
                  <span className="text-gray-700">Remember me</span>
                </label>
                <a href="#" className="text-red-700 text-sm">Forgot password?</a>
              </div>

              <button
                type="submit"
                className="w-full bg-red-700 text-white py-2 rounded-lg font-semibold hover:bg-red-800 transition-colors"
              >
                Log In
              </button>
            </form>

            <p className="text-center text-gray-500 text-sm mt-4">
              Don't have an account?{" "}
              <Link href="/signup" className="text-red-700 font-medium hover:underline">Sign Up</Link>
            </p>

            <hr className="my-4 border-gray-300" />
            <p className="text-center text-gray-400 text-xs">
              By continuing, you agree to CampusBuddy's Terms of Service and Privacy Policy
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}