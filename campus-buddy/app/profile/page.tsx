"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import DiscussionCard from "../components/DiscussionCard";

export default function ProfilePage() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [activeTab, setActiveTab] = useState("posts");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");

  useEffect(() => {
    setMounted(true);

    const loggedIn = localStorage.getItem("loggedIn");
    if (loggedIn !== "true") {
      router.push("/login");
      return;
    }

    const storedUsername = localStorage.getItem("username");
    const storedEmail = localStorage.getItem("email");

    if (storedUsername) setUsername(storedUsername);
    if (storedEmail) setEmail(storedEmail);
  }, [router]);

  if (!mounted) return null;

  const posts = [
    {
      title: "Best way to prepare for the CSCI 1302 final exam?",
      description:
        "Does anyone have tips for studying for the final? What topics should I focus on?",
      author: username || "CampusBuddy User",
      timeAgo: "2 hours ago",
      commentCount: 23,
      votes: 47,
      tags: ["CSCI 1302", "Exams"],
    },
  ];

  const followedCourses = [
    { code: "CSCI 1301", name: "Introduction to Programming" },
    { code: "CSCI 1302", name: "Software Development" },
    { code: "MATH 1113", name: "Pre-Calculus" },
    { code: "CSCI 2610", name: "Discrete Mathematics" },
  ];

  const achievements = [
    {
      title: "Top Contributor",
      subtitle: "50+ helpful posts",
      bg: "bg-yellow-50",
    },
    {
      title: "Course Creator",
      subtitle: "Created 3 mini-courses",
      bg: "bg-blue-50",
    },
    {
      title: "Active Member",
      subtitle: "200+ comments",
      bg: "bg-purple-50",
    },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-[#f8fafc]">
      <Navbar />

      <main className="mx-auto max-w-7xl flex-1 px-6 py-8">
        <section className="mb-8 rounded-[2rem] border border-gray-100 bg-white p-8 shadow-sm">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
              <div className="relative h-28 w-28 overflow-hidden rounded-full border-4 border-[#bb0d2f] shadow-sm">
                <Image
                  src="/images/profile-avatar.jpg"
                  alt="Profile picture"
                  fill
                  className="object-cover"
                />
              </div>

              <div>
                <h1 className="text-4xl font-extrabold text-[#0f172a]">
                  {username || "CampusBuddy User"}
                </h1>
                <p className="mt-1 text-[#64748b]">
                  {email || "No email available"}
                </p>

                <p className="mt-4 max-w-3xl text-[#475569]">
                  CS Major &apos;25 | Passionate about web development and AI |
                  Always happy to help fellow Dawgs!
                </p>

                <p className="mt-3 text-sm text-[#64748b]">
                  Joined September 2023
                </p>
              </div>
            </div>

            <button className="rounded-xl bg-[#bb0d2f] px-6 py-3 text-sm font-bold text-white hover:bg-[#9a0b27]">
              Edit Profile
            </button>
          </div>

          <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-4">
            <div className="rounded-2xl bg-[#f8fafc] p-6 text-center">
              <p className="text-3xl font-extrabold">47</p>
              <p className="mt-2 text-sm text-[#64748b]">Posts</p>
            </div>

            <div className="rounded-2xl bg-[#f8fafc] p-6 text-center">
              <p className="text-3xl font-extrabold">234</p>
              <p className="mt-2 text-sm text-[#64748b]">Comments</p>
            </div>

            <div className="rounded-2xl bg-[#f8fafc] p-6 text-center">
              <p className="text-3xl font-extrabold">12</p>
              <p className="mt-2 text-sm text-[#64748b]">Resources</p>
            </div>

            <div className="rounded-2xl bg-[#f8fafc] p-6 text-center">
              <p className="text-3xl font-extrabold">3</p>
              <p className="mt-2 text-sm text-[#64748b]">Mini-Courses</p>
            </div>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <div className="mb-6 flex rounded-2xl border border-gray-100 bg-white p-2">
              <button
                onClick={() => setActiveTab("posts")}
                className={`flex-1 rounded-xl px-4 py-3 text-sm font-bold ${
                  activeTab === "posts"
                    ? "border border-[#bb0d2f] bg-[#fef2f2] text-[#bb0d2f]"
                    : "text-[#475569]"
                }`}
              >
                Posts
              </button>

              <button
                onClick={() => setActiveTab("saved")}
                className="flex-1 rounded-xl px-4 py-3 text-sm font-bold text-[#475569]"
              >
                Saved Resources
              </button>

              <button
                onClick={() => setActiveTab("mini")}
                className="flex-1 rounded-xl px-4 py-3 text-sm font-bold text-[#475569]"
              >
                Mini-Courses
              </button>
            </div>

            <div className="space-y-5">
              {activeTab === "posts" &&
                posts.map((post, index) => (
                  <DiscussionCard
                    key={index}
                    title={post.title}
                    description={post.description}
                    author={post.author}
                    timeAgo={post.timeAgo}
                    commentCount={post.commentCount}
                    votes={post.votes}
                    tags={post.tags}
                  />
                ))}

              {activeTab === "saved" && (
                <div className="rounded-2xl bg-white p-6 text-gray-500">
                  No saved resources yet.
                </div>
              )}

              {activeTab === "mini" && (
                <div className="rounded-2xl bg-white p-6 text-gray-500">
                  No mini-courses yet.
                </div>
              )}
            </div>
          </div>

          <div className="space-y-6">
            <div className="rounded-2xl border border-gray-100 bg-white p-6">
              <h2 className="mb-4 text-xl font-bold">Followed Courses</h2>

              <div className="space-y-3">
                {followedCourses.map((course) => (
                  <div
                    key={course.code}
                    className="rounded-2xl bg-[#f8fafc] p-4"
                  >
                    <p className="font-bold">{course.code}</p>
                    <p className="text-sm text-gray-500">{course.name}</p>
                  </div>
                ))}
              </div>

              <button className="mt-4 w-full rounded-xl border border-[#bb0d2f] py-2 font-bold text-[#bb0d2f]">
                View All Courses
              </button>
            </div>

            <div className="rounded-2xl border border-gray-100 bg-white p-6">
              <h2 className="mb-4 text-xl font-bold">Achievements</h2>

              <div className="space-y-3">
                {achievements.map((a) => (
                  <div key={a.title} className={`rounded-2xl p-4 ${a.bg}`}>
                    <p className="font-bold">{a.title}</p>
                    <p className="text-sm text-gray-600">{a.subtitle}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}