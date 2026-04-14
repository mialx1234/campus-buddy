"use client";

import { useState } from "react";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import DiscussionCard from "./components/DiscussionCard";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Star, TrendingUp, PlusCircle } from "lucide-react";
import {
  trendingDiscussions,
  popularCourses,
  topProfessors,
} from "./mockData";
import { useAuth } from "./AuthProvider";
import CourseDiscussionModal from "./components/CourseDiscussionModal";

type Discussion = {
  id: number;
  title: string;
  description: string;
  author: string;
  timeAgo: string;
  commentCount: number;
  votes: number;
  tags: string[];
};

export default function Home() {
  const { isLoggedIn, login, logout } = useAuth();
  const [discussions, setDiscussions] = useState<Discussion[]>(trendingDiscussions);
  const [selectedDiscussionId, setSelectedDiscussionId] = useState<number | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleDiscussionClick = (id: number) => {
    setSelectedDiscussionId(id);
    setIsModalOpen(true);
  };

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    course: "",
    tag: "",
  });


  const handleLogin = () => {
    login();
  };

  const handleLogout = () => {
    logout();
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const newDiscussion: Discussion = {
      id: Date.now(),
      title: formData.title,
      description: formData.description,
      author: "You",
      timeAgo: "Just now",
      commentCount: 0,
      votes: 1,
      tags: [formData.course, formData.tag].filter(Boolean),
    };

    setDiscussions((prev) => [newDiscussion, ...prev]);

    setFormData({
      title: "",
      description: "",
      course: "",
      tag: "",
    });
  };

  return (
    <div className="min-h-screen bg-[#f8f8f8]">
      <Navbar />

      {/* Landing */}
      <section className="w-full bg-[#BA0C2F]">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-10 py-20">
          <div className="max-w-xl text-white">
            <h1 className="text-5xl font-bold leading-tight">
              Welcome to
              <br />
              CampusBuddy
            </h1>

            <p className="mt-6 text-lg text-white/90">
              Your community-driven learning platform. Discuss courses,
              review professors, share resources, and learn together.
            </p>

            <div className="mt-8 flex gap-4">
              {isLoggedIn ? (
                <>
                  <Link
                    href="/courses"
                    className="rounded-lg bg-white px-6 py-3 font-semibold text-[#c10022] transition hover:bg-gray-200"
                  >
                    Browse Courses
                  </Link>

                  <Link
                    href="/mini-courses"
                    className="rounded-lg border-2 border-white px-6 py-3 font-semibold text-white transition hover:bg-white hover:text-black"
                  >
                    Explore Mini-Courses
                  </Link>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={handleLogin}
                    className="rounded-lg bg-white px-6 py-3 font-semibold text-[#c10022] transition hover:bg-gray-200"
                  >
                    Log In
                  </button>

                  <button
                    type="button"
                    onClick={handleLogin}
                    className="rounded-lg border-2 border-white px-6 py-3 font-semibold text-white transition hover:bg-white hover:text-black"
                  >
                    Create Account
                  </button>
                </>
              )}
            </div>
          </div>

          <div className="relative h-[300px] w-[600px] overflow-hidden rounded-xl shadow-[0_20px_60px_rgba(0,0,0,0.35)]">
            <Image
              src="/images/arch.jpg"
              alt="UGA Arch"
              fill
              sizes="(max-width: 768px) 100vw, 600px"
              className="object-cover"
            />
          </div>
        </div>
      </section>

      {/* Add Item Form only for authenticated user */}
      {isLoggedIn && (
        <section className="mx-auto max-w-7xl px-10 pt-14">
          <div className="rounded-[2rem] border border-gray-200 bg-white p-8 shadow-sm">
            <div className="mb-6 flex items-center gap-3">
              <PlusCircle className="h-7 w-7 text-[#c10022]" />
              <h2 className="text-2xl font-bold text-[#0f172a]">
                Start a New Discussion
              </h2>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div>
                  <label
                    htmlFor="title"
                    className="mb-2 block text-sm font-semibold text-[#111827]"
                  >
                    Title
                  </label>
                  <input
                    id="title"
                    name="title"
                    type="text"
                    value={formData.title}
                    onChange={handleChange}
                    placeholder="Ex: Best professor for CSCI 1302?"
                    required
                    className="w-full rounded-2xl border border-gray-200 bg-[#f7f7f8] px-4 py-3 text-sm text-[#111827] outline-none transition focus:border-[#c10022]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="course"
                    className="mb-2 block text-sm font-semibold text-[#111827]"
                  >
                    Course
                  </label>
                  <input
                    id="course"
                    name="course"
                    type="text"
                    value={formData.course}
                    onChange={handleChange}
                    placeholder="Ex: CSCI 1302"
                    required
                    className="w-full rounded-2xl border border-gray-200 bg-[#f7f7f8] px-4 py-3 text-sm text-[#111827] outline-none transition focus:border-[#c10022]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="description"
                  className="mb-2 block text-sm font-semibold text-[#111827]"
                >
                  Description
                </label>
                <textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Write your question or topic here..."
                  required
                  rows={5}
                  className="w-full rounded-2xl border border-gray-200 bg-[#f7f7f8] px-4 py-3 text-sm text-[#111827] outline-none transition focus:border-[#c10022]"
                />
              </div>

              <div>
                <label
                  htmlFor="tag"
                  className="mb-2 block text-sm font-semibold text-[#111827]"
                >
                  Extra Tag
                </label>
                <input
                  id="tag"
                  name="tag"
                  type="text"
                  value={formData.tag}
                  onChange={handleChange}
                  placeholder="Ex: Advice, Midterm, Study Group"
                  className="w-full rounded-2xl border border-gray-200 bg-[#f7f7f8] px-4 py-3 text-sm text-[#111827] outline-none transition focus:border-[#c10022]"
                />
              </div>

              <div className="flex gap-3">
                <button
                  type="submit"
                  className="rounded-lg bg-[#c10022] px-6 py-3 font-semibold text-white transition hover:bg-[#990e2a]"
                >
                  Post Discussion
                </button>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded-lg border border-gray-300 bg-white px-6 py-3 font-semibold text-[#374151] transition hover:border-[#c10022] hover:text-[#c10022]"
                >
                  Log Out
                </button>
              </div>
            </form>
          </div>
        </section>
      )}

      {/* Homepage Content */}
      <section className="mx-auto max-w-7xl px-10 py-14">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[2fr_1fr]">
          {/* Left Section */}
          <div>
            <div className="mb-8 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <TrendingUp className="h-7 w-7 text-[#c10022]" />
                <h2 className="text-4xl font-bold text-[#0f172a]">
                  Trending Discussions
                </h2>
              </div>

              <button
                onClick={() => setIsModalOpen(true)}
                className="flex items-center gap-2 text-xl font-semibold text-[#c10022] hover:underline"
              >
                View All
              </button>
                <ArrowRight className="h-5 w-5" />
            </div>

            <div className="space-y-6">
              {discussions.map((discussion) => (
                <DiscussionCard
                  key={discussion.id}
                  title={discussion.title}
                  description={discussion.description}
                  author={discussion.author}
                  timeAgo={discussion.timeAgo}
                  commentCount={discussion.commentCount}
                  votes={discussion.votes}
                  tags={discussion.tags}
                  onClick={() => handleDiscussionClick(discussion.id)}
                />
              ))}
            </div>

            {!isLoggedIn && (
              <div className="mt-6 flex justify-center">
                <button
                  type="button"
                  onClick={handleLogin}
                  className="text-sm font-semibold text-[#c10022] hover:underline"
                >
                  Read more ↓
                </button>
              </div>
            )}
          </div>

          {/* Right Section */}
          <div className="space-y-8">
            <div className="rounded-[2rem] border border-gray-200 bg-white p-8 shadow-sm">
              <h3 className="mb-6 text-2xl font-bold text-[#0f172a]">
                Popular Courses
              </h3>

              <div className="space-y-4">
                {popularCourses.map((course) => (
                  <Link
                    key={course.id}
                    href={isLoggedIn ? "/courses" : "/"}
                    className="block rounded-2xl bg-[#f7f7f8] px-5 py-4 transition hover:-translate-y-0.5 hover:bg-[#efefef] hover:shadow-sm"
                  >
                    <p className="text-lg font-semibold text-[#111827]">
                      {course.courseName}
                    </p>
                    <p className="mt-1 text-sm text-[#6b7280]">
                      {course.courseCode}
                    </p>
                  </Link>
                ))}
              </div>
            </div>

            <div className="rounded-[2rem] border border-gray-200 bg-white p-8 shadow-sm">
              <div className="mb-6 flex items-center gap-3">
                <Star className="h-6 w-6 text-[#c10022]" />
                <h3 className="text-2xl font-bold text-[#0f172a]">
                  Top-Rated Professors
                </h3>
              </div>

              <div className="space-y-3">
                {topProfessors.map((professor) => (
                  <div
                    key={professor.id}
                    className="cursor-pointer rounded-xl transition hover:bg-[#f9fafb]"
                  >
                    <div className="flex items-center gap-3 px-3 py-2.5">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#b0002a] text-sm font-bold text-white">
                        {professor.initials}
                      </div>

                      <div>
                        <p className="text-sm font-semibold text-[#111827]">
                          {professor.name}
                        </p>

                        <div className="mt-0.5 flex items-center gap-1.5 text-xs text-[#6b7280]">
                          <span className="text-[#f4b400]">⭐</span>
                          <span className="font-semibold text-[#111827]">
                            {professor.rating}
                          </span>
                          <span>({professor.reviews} reviews)</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {isModalOpen && selectedDiscussionId && (
        <CourseDiscussionModal
          courseCode="CSCI 1302"
          courseName="Software Development"
          discussions={[]} // you’ll wire this later
          selectedDiscussionId={String(selectedDiscussionId)}
          commentsByDiscussion={{}}
          currentUsername="You"
          onClose={() => setIsModalOpen(false)}
          onSelectDiscussion={() => { }}
          onAddComment={() => { }}
          onCreateDiscussion={() => { }}
          onDeleteDiscussion={() => { }}
          onDeleteComment={() => { }}
        />
      )}

      <Footer />
    </div>
  );
}