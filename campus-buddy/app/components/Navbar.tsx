"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import Image from "next/image";
import { useAuth } from "../AuthProvider";

const Navbar = () => {
  const [searchText, setSearchText] = useState("");
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [mounted, setMounted] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const { isLoggedIn, logout } = useAuth();

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleLoginButton = () => {
    router.push("/login");
  };

  const handleLogout = () => {
    logout();
    router.push("/");
  };

  if (!mounted) return null;

  return (
    <nav className="flex min-h-[80px] items-center justify-between border-b border-gray-100 bg-white px-13 py-4">
      <Link
        href="/"
        className="group flex items-center gap-4 rounded-xl transition-all duration-200 hover:-translate-y-0.5"
      >
        <div className="h-16 w-16 overflow-hidden rounded-xl shadow-sm transition-all duration-200 group-hover:shadow-md">
          <Image
            src="/images/logo.svg"
            alt="CampusBuddy Logo"
            width={64}
            height={64}
            className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
          />
        </div>

        <span className="cursor-pointer text-2xl font-extrabold tracking-tight text-[#1a1a1a] transition-colors duration-200 group-hover:text-[#bb0d2f]">
          CampusBuddy
        </span>
      </Link>

      <div className="max-w-2xl flex-grow px-12">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            const trimmed = searchText.trim();
            router.push(
              trimmed
                ? `/courses?search=${encodeURIComponent(trimmed)}`
                : "/courses"
            );
          }}
        >
          <div
            className={`relative rounded-xl border transition-all duration-200 ${
              isSearchFocused ? "border-gray-400" : "border-transparent"
            }`}
          >
            <input
              type="text"
              value={searchText}
              onChange={(event) => setSearchText(event.target.value)}
              onFocus={() => setIsSearchFocused(true)}
              onBlur={() => setIsSearchFocused(false)}
              className="w-full rounded-xl bg-[#f3f4f6] px-6 py-3 text-sm text-gray-700 placeholder-gray-500 transition-colors focus:outline-none"
              placeholder="Search courses, professors, topics..."
            />
          </div>
        </form>
      </div>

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

        {isLoggedIn ? (
          pathname === "/profile" ? (
            <div className="ml-4">
              <button
                onClick={handleLogout}
                className="rounded-xl bg-[#bb0d2f] px-6 py-2.5 text-base font-bold text-white shadow-sm transition-colors hover:bg-[#9a0b27]"
              >
                Log Out
              </button>
            </div>
          ) : (
            <div className="ml-4">
              <Link
                href="/profile"
                className="block rounded-full transition-transform duration-200 hover:scale-105"
              >
                <div className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-full border-2 border-[#bb0d2f] bg-[#fdf2f4] shadow-sm">
                  <Image
                    src="/images/profile-placeholder.png"
                    alt="Profile"
                    width={44}
                    height={44}
                    className="h-full w-full object-cover"
                  />
                </div>
              </Link>
            </div>
          )
        ) : (
          <div className="ml-4">
            <button
              onClick={handleLoginButton}
              className="rounded-xl bg-[#bb0d2f] px-8 py-2.5 text-base font-bold text-white shadow-sm transition-colors hover:bg-[#9a0b27]"
            >
              Log In
            </button>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;