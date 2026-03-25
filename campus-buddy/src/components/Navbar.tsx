"use client";

import { useState } from "react";
import Link from "next/link";

const Navbar = () => {
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  return (
    <nav className="flex items-center justify-between px-13 py-4 bg-white border-b border-gray-100 min-h-[80px]">

      {/* Logo */}
      <div className="flex items-center gap-4">
        <div className="w-16 h-16 overflow-hidden rounded-xl shadow-sm">
          <img
            src="/images/logo.svg"
            alt="CampusBuddy Logo"
            className="w-full h-full object-cover"
          />
        </div>

        <Link href="/">
          <span className="text-2xl font-extrabold text-[#1a1a1a] tracking-tight cursor-pointer">
            CampusBuddy
          </span>
        </Link>
      </div>

      {/* Search Bar */}
      <div className="flex-grow max-w-2xl px-12">
        <div
          className={`relative transition-all duration-200 rounded-xl border ${
            isSearchFocused ? "border-gray-400" : "border-transparent"
          }`}
        >
          <input
            type="text"
            onFocus={() => setIsSearchFocused(true)}
            onBlur={() => setIsSearchFocused(false)}
            className="w-full py-3 px-6 bg-[#f3f4f6] rounded-xl focus:outline-none text-gray-700 placeholder-gray-500 text-sm transition-colors"
            placeholder="Search courses, professors, topics..."
          />
        </div>
      </div>

      {/* Courses and Mini-Courses */}
      <div className="flex items-center gap-4">

        <Link
          href="/courses"
          className="px-5 py-2 rounded-lg text-[#374151] font-semibold text-base transition-all duration-200 hover:bg-gray-100 hover:text-[#bb0d2f]"
        >
          Courses
        </Link>

        <Link
          href="/mini-courses"
          className="px-5 py-2 rounded-lg text-[#374151] font-semibold text-base transition-all duration-200 hover:bg-gray-100 hover:text-[#bb0d2f]"
        >
          Mini-Courses
        </Link>

        <div className="ml-4">
          <Link href="/login">
            <button className="bg-[#bb0d2f] hover:bg-[#9a0b27] text-white px-8 py-2.5 rounded-xl font-bold text-base transition-colors shadow-sm">
              Log In
            </button>
          </Link>
        </div>

      </div>
    </nav>
  );
};

export default Navbar;