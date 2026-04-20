"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import Image from "next/image";
import { Menu, X } from "lucide-react";
import { useAuth } from "../AuthProvider";

const Navbar = () => {
  const [searchText, setSearchText] = useState("");
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [username, setUsername] = useState("");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const router = useRouter();
  const pathname = usePathname();
  const { isLoggedIn, logout } = useAuth();

  useEffect(() => {
    setMounted(true);
    const storedUsername = localStorage.getItem("username") || "";
    setUsername(storedUsername);
  }, []);

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [pathname]);

  const handleLoginButton = () => {
    router.push("/login");
  };

  const handleLogout = () => {
    logout();
    router.push("/");
  };

  const handleSearchSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = searchText.trim();
    router.push(trimmed ? `/courses?search=${encodeURIComponent(trimmed)}` : "/courses");
    setIsMobileMenuOpen(false);
  };

  if (!mounted) return null;

  return (
<<<<<<< HEAD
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
                ? `/search?query=${encodeURIComponent(trimmed)}`
                : "/search"
            );
          }}
=======
    <nav className="border-b border-gray-100 bg-white">
      <div className="mx-auto flex min-h-[80px] max-w-7xl items-center justify-between px-6 py-4">
        <Link
          href="/"
          className="group flex items-center gap-4 rounded-xl transition-all duration-200 hover:-translate-y-0.5"
>>>>>>> 6d8008276ca735e45555d491b83ff67abdefccad
        >
          <div className="h-14 w-14 overflow-hidden rounded-xl shadow-sm transition-all duration-200 group-hover:shadow-md sm:h-16 sm:w-16">
            <Image
              src="/images/logo.svg"
              alt="CampusBuddy Logo"
              width={64}
              height={64}
              className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
            />
          </div>

          <span className="text-xl font-extrabold tracking-tight text-[#1a1a1a] transition-colors duration-200 group-hover:text-[#bb0d2f] sm:text-2xl">
            CampusBuddy
          </span>
        </Link>

        <div className="hidden flex-1 items-center justify-center px-8 lg:flex">
          <form onSubmit={handleSearchSubmit} className="w-full max-w-2xl">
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

        <div className="hidden items-center gap-3 lg:flex">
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

          {isLoggedIn && username && (
            <span className="ml-1 text-sm font-semibold text-[#374151]">
              Welcome, <span className="text-[#bb0d2f]">{username}</span>
            </span>
          )}

          {isLoggedIn ? (
            pathname === "/profile" ? (
              <div className="ml-2">
                <button
                  onClick={handleLogout}
                  className="rounded-xl bg-[#bb0d2f] px-6 py-2.5 text-base font-bold text-white shadow-sm transition-colors hover:bg-[#9a0b27]"
                >
                  Log Out
                </button>
              </div>
            ) : (
              <div className="ml-2">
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
            <div className="ml-2">
              <button
                onClick={handleLoginButton}
                className="rounded-xl bg-[#bb0d2f] px-8 py-2.5 text-base font-bold text-white shadow-sm transition-colors hover:bg-[#9a0b27]"
              >
                Log In
              </button>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => setIsMobileMenuOpen((prev) => !prev)}
          className="flex h-11 w-11 items-center justify-center rounded-xl border border-gray-200 text-[#374151] transition hover:bg-gray-50 lg:hidden"
          aria-label="Toggle menu"
        >
          {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {isMobileMenuOpen && (
        <div className="border-t border-gray-100 bg-white px-6 py-5 lg:hidden">
          <form onSubmit={handleSearchSubmit} className="mb-5">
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

          <div className="flex flex-col gap-3">
            <Link
              href="/courses"
              className="rounded-xl px-4 py-3 text-base font-semibold text-[#374151] transition hover:bg-gray-50 hover:text-[#bb0d2f]"
            >
              Courses
            </Link>

            <Link
              href="/mini-courses"
              className="rounded-xl px-4 py-3 text-base font-semibold text-[#374151] transition hover:bg-gray-50 hover:text-[#bb0d2f]"
            >
              Mini-Courses
            </Link>

            {isLoggedIn && username && (
              <div className="rounded-xl bg-[#f8fafc] px-4 py-3 text-sm font-semibold text-[#374151]">
                Welcome, <span className="text-[#bb0d2f]">{username}</span>
              </div>
            )}

            {isLoggedIn ? (
              <>
                <Link
                  href="/profile"
                  className="rounded-xl px-4 py-3 text-base font-semibold text-[#374151] transition hover:bg-gray-50 hover:text-[#bb0d2f]"
                >
                  Profile
                </Link>

                <button
                  onClick={handleLogout}
                  className="rounded-xl bg-[#bb0d2f] px-6 py-3 text-base font-bold text-white shadow-sm transition-colors hover:bg-[#9a0b27]"
                >
                  Log Out
                </button>
              </>
            ) : (
              <button
                onClick={handleLoginButton}
                className="rounded-xl bg-[#bb0d2f] px-6 py-3 text-base font-bold text-white shadow-sm transition-colors hover:bg-[#9a0b27]"
              >
                Log In
              </button>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;