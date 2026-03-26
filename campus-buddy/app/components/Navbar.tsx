"use client";

import { useState } from "react";
import Link from "next/link";

const Navbar = () => {
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  return (
    <nav className="flex min-h-[80px] items-center justify-between border-b border-gray-100 bg-white px-13 py-4">
      {/* Logo */}
      <Link
        href="/"
        className="group flex items-center gap-4 rounded-xl transition-all duration-200 hover:-translate-y-0.5"
      >
        <div className="h-16 w-16 overflow-hidden rounded-xl shadow-sm transition-all duration-200 group-hover:shadow-md">
          <img
            src="/images/logo.svg"
            alt="CampusBuddy Logo"
            className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
          />
        </div>

        <span className="cursor-pointer text-2xl font-extrabold tracking-tight text-[#1a1a1a] transition-colors duration-200 group-hover:text-[#bb0d2f]">
          CampusBuddy
        </span>
      </Link>

      {/* Search Bar */}
      <div className="flex-grow max-w-2xl px-12">
        <div
          className={`relative rounded-xl border transition-all duration-200 ${
            isSearchFocused ? "border-gray-400" : "border-transparent"
          }`}
        >
          <input
            type="text"
            onFocus={() => setIsSearchFocused(true)}
            onBlur={() => setIsSearchFocused(false)}
            className="w-full rounded-xl bg-[#f3f4f6] px-6 py-3 text-sm text-gray-700 placeholder-gray-500 transition-colors focus:outline-none"
            placeholder="Search courses, professors, topics..."
          />
        </div>
      </div>

      {/* Courses and Mini-Courses */}
      <div className="flex items-center gap-4">
        <Link
          href="/courses"
          className="rounded-lg px-5 py-2 text-base font-semibold text-[#374151] transition-all duration-200 hover:bg-gray-100 hover:text-[#bb0d2f]"
        >
          Courses
        </Link>

        <Link
          href="/mini-courses"
          className="rounded-lg px-5 py-2 text-base font-semibold text-[#374151] transition-all duration-200 hover:bg-gray-100 hover:text-[#bb0d2f]"
        >
          Mini-Courses
        </Link>

        <div className="ml-4">
          <Link href="/login">
            <button className="rounded-xl bg-[#bb0d2f] px-8 py-2.5 text-base font-bold text-white shadow-sm transition-colors hover:bg-[#9a0b27]">
              Log In
            </button>
          </Link>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;