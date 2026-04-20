"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import DiscussionCard from "../components/DiscussionCard";

type Post = {
  id: string;
  title: string;
  description: string;
  author: string;
  timeAgo: string;
  commentCount: number;
  votes: number;
  tags: string[];
};

type MiniCourse = {
  id: number | string;
  title: string;
  description: string;
  author: string;
  tags: string[];
  topic?: string;
  duration?: string;
  views?: number;
  preview?: boolean;
  videoId?: string;
};

type FollowedCourse = {
  code: string;
  name: string;
};

type CourseOption = {
  code: string;
  title: string;
};

type MeResponse = {
  user: {
    id: string;
    username: string;
    email: string;
    bio?: string;
    major?: string;
    followedCourses?: FollowedCourse[];
    role?: string;
    createdAt?: string;
  };
};

export default function ProfilePage() {
  const router = useRouter();

  const [mounted, setMounted] = useState(false);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [activeTab, setActiveTab] = useState("posts");

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [userId, setUserId] = useState<string | null>(null);
  const [bio, setBio] = useState("");
  const [major, setMajor] = useState("");
  const [joinedAt, setJoinedAt] = useState("");
  const [profileError, setProfileError] = useState("");

  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editUsername, setEditUsername] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editBio, setEditBio] = useState("");
  const [editMajor, setEditMajor] = useState("");
  const [editCurrentPassword, setEditCurrentPassword] = useState("");
  const [editNewPassword, setEditNewPassword] = useState("");
  const [profileSaving, setProfileSaving] = useState(false);

  const [followCourseError, setFollowCourseError] = useState("");
  const [courseSuggestions, setCourseSuggestions] = useState<CourseOption[]>([]);
  const [followedCourses, setFollowedCourses] = useState<FollowedCourse[]>([]);

  const [newFollowCourseCode, setNewFollowCourseCode] = useState("");
  const [newFollowCourseName, setNewFollowCourseName] = useState("");

  const [savedMiniCourses, setSavedMiniCourses] = useState<MiniCourse[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      return JSON.parse(localStorage.getItem("savedMiniCourses") ?? "[]");
    } catch {
      return [];
    }
  });

  const [posts, setPosts] = useState<Post[]>([]);
  const [commentCount, setCommentCount] = useState(0);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const token = localStorage.getItem("token");

        if (!token) {
          router.push("/login");
          return;
        }

        const response = await fetch("/api/auth/me", {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data: MeResponse = await response.json();

        if (!response.ok || !data?.user) {
          setProfileError(data && "user" in data ? "" : "Failed to load profile.");
          router.push("/login");
          return;
        }

        setUserId(data.user.id);
        setUsername(data.user.username);
        setEmail(data.user.email);
        setBio(data.user.bio ?? "");
        setMajor(data.user.major ?? "");
        setFollowedCourses(data.user.followedCourses ?? []);

        localStorage.setItem("userId", data.user.id);

        if (data.user.createdAt) {
          setJoinedAt(
            new Date(data.user.createdAt).toLocaleDateString(undefined, {
              year: "numeric",
              month: "long",
            })
          );
        }
      } catch {
        setProfileError("Failed to load profile.");
      } finally {
        setLoadingProfile(false);
      }
    };

    if (mounted) {
      void loadProfile();
    }
  }, [mounted, router]);

  useEffect(() => {
    const loadCommentCount = async () => {
      try {
        const token = localStorage.getItem("token");
        const currentUsername = localStorage.getItem("username");

        if (!token || !currentUsername) return;

        const discussionsResponse = await fetch("/api/discussions", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!discussionsResponse.ok) return;

        const discussions = await discussionsResponse.json();

        if (!Array.isArray(discussions) || discussions.length === 0) {
          setCommentCount(0);
          return;
        }

        const commentRequests = discussions.map((discussion: { id: string }) =>
          fetch(`/api/discussions/${encodeURIComponent(discussion.id)}/comments`)
            .then((res) => (res.ok ? res.json() : []))
            .catch(() => [])
        );

        const allCommentArrays = await Promise.all(commentRequests);

        const total = allCommentArrays.reduce((count, comments) => {
          if (!Array.isArray(comments)) return count;

          const matching = comments.filter(
            (comment: { author?: string }) => comment.author === currentUsername
          ).length;

          return count + matching;
        }, 0);

        setCommentCount(total);
      } catch (error) {
        console.error("Failed to load comment count:", error);
        setCommentCount(0);
      }
    };

    if (mounted) {
      void loadCommentCount();
    }
  }, [mounted]);

  useEffect(() => {
    const loadPosts = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) return;

        const response = await fetch("/api/discussions", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok) return;

        const username = localStorage.getItem("username");

        const userPosts = data
          .filter((post: any) => post.author === username)
          .map((post: any) => ({
            id: post.id,
            title: post.title,
            description: post.description,
            author: post.author,
            timeAgo: "Recently", // optional: improve later
            commentCount: post.comments,
            votes: post.votes,
            tags: post.tags,
          }));

        setPosts(userPosts);
      } catch (error) {
        console.error("Failed to load posts:", error);
      }
    };

    if (mounted) {
      void loadPosts();
    }
  }, [mounted]);

  useEffect(() => {
    const loadCourseSuggestions = async () => {
      try {
        const response = await fetch("/api/courses");
        if (!response.ok) return;
        const courses = await response.json();
        setCourseSuggestions(courses as CourseOption[]);
      } catch {
        // ignore
      }
    };

    void loadCourseSuggestions();
  }, []);

  useEffect(() => {
    localStorage.setItem("savedMiniCourses", JSON.stringify(savedMiniCourses));
  }, [savedMiniCourses]);

  const handleStartProfileEdit = () => {
    setEditUsername(username);
    setEditEmail(email);
    setEditBio(bio);
    setEditMajor(major);
    setProfileError("");
    setIsEditingProfile(true);
  };

  const handleCancelProfileEdit = () => {
    setIsEditingProfile(false);
    setProfileError("");
    setEditCurrentPassword("");
    setEditNewPassword("");
  };

  const handleSaveProfile = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!userId) {
      setProfileError("Unable to update profile. User ID is missing.");
      return;
    }

    setProfileSaving(true);
    setProfileError("");

    try {
      const response = await fetch("/api/auth/update", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userId,
          username: editUsername,
          email: editEmail,
          bio: editBio,
          major: editMajor,
          currentPassword: editCurrentPassword || undefined,
          newPassword: editNewPassword || undefined,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setProfileError(data.message || "Failed to update profile.");
        return;
      }

      setUsername(data.user.username);
      setEmail(data.user.email);
      setBio(data.user.bio ?? "");
      setMajor(data.user.major ?? "");
      setFollowedCourses(data.user.followedCourses ?? followedCourses);

      setEditCurrentPassword("");
      setEditNewPassword("");
      setIsEditingProfile(false);
    } catch {
      setProfileError("Something went wrong while saving your profile.");
    } finally {
      setProfileSaving(false);
    }
  };

  const normalizeCourseCode = (value: string) =>
    value.trim().toUpperCase().replace(/[-\s]+/g, " ").trim();

  const followCoursePattern = /^[A-Z]{2,4}\s?\d{3,4}$/;

  const fetchCourseByCode = async (courseCode: string) => {
    if (!followCoursePattern.test(courseCode)) return;

    try {
      const response = await fetch(
        `/api/courses?code=${encodeURIComponent(courseCode)}`
      );
      if (!response.ok) {
        setNewFollowCourseName("");
        return;
      }
      const course = await response.json();
      if (course?.title) {
        setNewFollowCourseName(course.title);
      } else {
        setNewFollowCourseName("");
      }
    } catch {
      setNewFollowCourseName("");
    }
  };

  const handleFollowCourseCodeChange = (value: string) => {
    const normalizedCode = normalizeCourseCode(value);
    setNewFollowCourseCode(value);
    setFollowCourseError("");

    if (!normalizedCode) {
      setNewFollowCourseName("");
      return;
    }

    const match = courseSuggestions.find(
      (course) => course.code === normalizedCode
    );
    if (match) {
      setNewFollowCourseName(match.title);
      return;
    }

    void fetchCourseByCode(normalizedCode);
  };

  const handleRemoveSavedCourse = (courseId: string | number) => {
    setSavedMiniCourses((prev) =>
      prev.filter((course) => String(course.id) !== String(courseId))
    );
  };

  const persistFollowedCourses = async (next: FollowedCourse[]) => {
    if (!userId) return;

    try {
      const response = await fetch("/api/auth/update", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          username,
          email,
          bio,
          major,
          followedCourses: next,
        }),
      });

      const data = await response.json();

      if (response.ok && data?.user?.followedCourses) {
        setFollowedCourses(data.user.followedCourses);
      }
    } catch {
    }
  };

  const handleFollowedCourseRemove = (courseCode: string) => {
    const next = followedCourses.filter((course) => course.code !== courseCode);
    setFollowedCourses(next);
    void persistFollowedCourses(next);
  };

  const handleAddFollowedCourse = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const normalizedCode = newFollowCourseCode
      .trim()
      .toUpperCase()
      .replace(/[-\s]+/g, " ")
      .trim();

    const code = normalizedCode;
    const name = newFollowCourseName.trim();

    if (!code || !name) {
      setFollowCourseError("Course code and course name are both required.");
      return;
    }

    if (!followCoursePattern.test(code)) {
      setFollowCourseError(
        "Course code must be in the format CSCI 1302 or MATH 2250."
      );
      return;
    }

    if (name.length < 5) {
      setFollowCourseError("Course name must be at least 5 characters long.");
      return;
    }

    const nextCourse = { code, name };

    if (followedCourses.some((course) => course.code === nextCourse.code)) {
      setFollowCourseError("Course is already followed.");
      return;
    }

    const next = [...followedCourses, nextCourse];
    setFollowedCourses(next);
    setNewFollowCourseCode("");
    setNewFollowCourseName("");
    setFollowCourseError("");
    void persistFollowedCourses(next);
  };

  const handleSavedCourseClick = (course: MiniCourse) => {
    if (course.videoId) {
      window.open(`https://www.youtube.com/watch?v=${course.videoId}`, "_blank");
      return;
    }
    router.push(`/mini-courses?search=${encodeURIComponent(course.title)}`);
  };

  if (!mounted || loadingProfile) {
    return (
      <div className="min-h-screen bg-[#f8fafc]">
        <Navbar />
        <main className="mx-auto max-w-7xl px-6 py-8">
          <div className="rounded-2xl bg-white p-6 shadow-sm">Loading profile...</div>
        </main>
      </div>
    );
  }

  const tabButtonBase =
    "flex-1 rounded-xl px-4 py-3 text-sm font-bold transition duration-200 ease-in-out";

  return (
    <div className="flex min-h-screen flex-col bg-[#f8fafc]">
      <Navbar />

      <main className="mx-auto max-w-7xl flex-1 px-6 py-8">
        <section className="mb-8 rounded-[2rem] border border-gray-100 bg-white p-8 shadow-sm">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
              <div className="relative h-28 w-28 overflow-hidden rounded-full border-4 border-[#bb0d2f] shadow-sm">
                <Image
                  src="/images/profile-placeholder.png"
                  alt="Profile picture"
                  fill
                  className="object-cover"
                />
              </div>

              <div>
                <div className="flex flex-col gap-3">
                  <h1 className="text-4xl font-extrabold text-[#0f172a]">
                    {username}
                  </h1>
                  <p className="text-sm text-[#64748b]">{email}</p>
                  <p className="mt-4 max-w-3xl text-[#475569]">
                    {bio || "No bio added yet."}
                  </p>
                  {major && (
                    <p className="mt-3 text-sm text-[#64748b]">{major} Major</p>
                  )}
                  {joinedAt && (
                    <p className="mt-1 text-sm text-[#64748b]">Joined {joinedAt}</p>
                  )}
                  {profileError && (
                    <p className="mt-2 text-sm text-red-600">{profileError}</p>
                  )}
                </div>
              </div>
            </div>

            <div className="w-full sm:w-auto">
              {isEditingProfile ? (
                <form onSubmit={handleSaveProfile} className="space-y-4">
                  <div>
                    <label className="mb-1 block text-sm font-semibold text-[#0f172a]">
                      Username
                    </label>
                    <input
                      value={editUsername}
                      onChange={(e) => setEditUsername(e.target.value)}
                      className="w-full rounded-2xl border border-gray-300 bg-[#f8fafc] px-4 py-3 text-sm text-[#0f172a] outline-none transition focus:border-[#bb0d2f] focus:ring-2 focus:ring-[#bb0d2f]/20"
                      required
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-semibold text-[#0f172a]">
                      Email
                    </label>
                    <input
                      type="email"
                      value={editEmail}
                      onChange={(e) => setEditEmail(e.target.value)}
                      className="w-full rounded-2xl border border-gray-300 bg-[#f8fafc] px-4 py-3 text-sm text-[#0f172a] outline-none transition focus:border-[#bb0d2f] focus:ring-2 focus:ring-[#bb0d2f]/20"
                      required
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-semibold text-[#0f172a]">
                      Bio
                    </label>
                    <textarea
                      rows={3}
                      value={editBio}
                      onChange={(e) => setEditBio(e.target.value)}
                      className="w-full rounded-2xl border border-gray-300 bg-[#f8fafc] px-4 py-3 text-sm text-[#0f172a] outline-none transition focus:border-[#bb0d2f] focus:ring-2 focus:ring-[#bb0d2f]/20"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-semibold text-[#0f172a]">
                      Major
                    </label>
                    <input
                      value={editMajor}
                      onChange={(e) => setEditMajor(e.target.value)}
                      className="w-full rounded-2xl border border-gray-300 bg-[#f8fafc] px-4 py-3 text-sm text-[#0f172a] outline-none transition focus:border-[#bb0d2f] focus:ring-2 focus:ring-[#bb0d2f]/20"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-semibold text-[#0f172a]">
                      Current Password
                    </label>
                    <input
                      type="password"
                      value={editCurrentPassword}
                      onChange={(e) => setEditCurrentPassword(e.target.value)}
                      className="w-full rounded-2xl border border-gray-300 bg-[#f8fafc] px-4 py-3 text-sm text-[#0f172a] outline-none transition focus:border-[#bb0d2f] focus:ring-2 focus:ring-[#bb0d2f]/20"
                      placeholder="Leave blank unless changing password"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-semibold text-[#0f172a]">
                      New Password
                    </label>
                    <input
                      type="password"
                      value={editNewPassword}
                      onChange={(e) => setEditNewPassword(e.target.value)}
                      className="w-full rounded-2xl border border-gray-300 bg-[#f8fafc] px-4 py-3 text-sm text-[#0f172a] outline-none transition focus:border-[#bb0d2f] focus:ring-2 focus:ring-[#bb0d2f]/20"
                      placeholder="Leave blank unless changing password"
                    />
                  </div>
                  {profileError && (
                    <div className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">
                      {profileError}
                    </div>
                  )}
                  <div className="flex flex-wrap gap-3">
                    <button
                      type="submit"
                      disabled={profileSaving}
                      className="rounded-xl bg-[#bb0d2f] px-6 py-3 text-sm font-bold text-white hover:bg-[#9a0b27] disabled:opacity-60"
                    >
                      {profileSaving ? "Saving..." : "Save Changes"}
                    </button>
                    <button
                      type="button"
                      onClick={handleCancelProfileEdit}
                      className="rounded-xl border border-gray-300 bg-white px-6 py-3 text-sm font-bold text-[#374151] hover:border-[#bb0d2f] hover:text-[#bb0d2f]"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <button
                  type="button"
                  onClick={handleStartProfileEdit}
                  className="rounded-xl bg-[#bb0d2f] px-6 py-3 text-sm font-bold text-white hover:bg-[#9a0b27]"
                >
                  Edit Profile
                </button>
              )}
            </div>
          </div>

          <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-4">
            <div className="rounded-2xl bg-[#f8fafc] p-6 text-center">
              <p className="text-3xl font-extrabold">{posts.length}</p>
              <p className="mt-2 text-sm text-[#64748b]">Posts</p>
            </div>

            <div className="rounded-2xl bg-[#f8fafc] p-6 text-center">
              <p className="text-3xl font-extrabold">{commentCount}</p>
              <p className="mt-2 text-sm text-[#64748b]">Comments</p>
            </div>

            <div className="rounded-2xl bg-[#f8fafc] p-6 text-center">
              <p className="text-3xl font-extrabold">{savedMiniCourses.length}</p>
              <p className="mt-2 text-sm text-[#64748b]">Resources</p>
            </div>

            <div className="rounded-2xl bg-[#f8fafc] p-6 text-center">
              <p className="text-3xl font-extrabold">{savedMiniCourses.length}</p>
              <p className="mt-2 text-sm text-[#64748b]">Mini-Courses</p>
            </div>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <div className="mb-6 flex rounded-2xl border border-gray-100 bg-white p-2">
              <button
                onClick={() => setActiveTab("posts")}
                className={`${tabButtonBase} ${
                  activeTab === "posts"
                    ? "border border-[#bb0d2f] bg-[#fef2f2] text-[#bb0d2f]"
                    : "text-[#475569] hover:bg-[#f8fafc]"
                }`}
              >
                Posts
              </button>

              <button
                onClick={() => setActiveTab("saved")}
                className={`${tabButtonBase} ${
                  activeTab === "saved"
                    ? "border border-[#bb0d2f] bg-[#fef2f2] text-[#bb0d2f]"
                    : "text-[#475569] hover:bg-[#f8fafc]"
                }`}
              >
                Saved Resources
              </button>

              <button
                onClick={() => setActiveTab("mini")}
                className={`${tabButtonBase} ${
                  activeTab === "mini"
                    ? "border border-[#bb0d2f] bg-[#fef2f2] text-[#bb0d2f]"
                    : "text-[#475569] hover:bg-[#f8fafc]"
                }`}
              >
                Mini-Courses
              </button>
            </div>

            <div className="space-y-5 transition-all duration-200 ease-in-out">
              {activeTab === "posts" &&
                (posts.length === 0 ? (
                  <div className="rounded-2xl bg-white p-6 text-gray-500">
                    No posts yet.
                  </div>
                ) : (
                  posts.map((post) => (
                    <Link
                      key={post.id}
                      href={`/discussions/${encodeURIComponent(post.id)}`}
                      className="block"
                    >
                      <DiscussionCard
                        title={post.title}
                        description={post.description}
                        author={post.author}
                        timeAgo={post.timeAgo}
                        commentCount={post.commentCount}
                        votes={post.votes}
                        tags={post.tags}
                      />
                    </Link>
                  ))
                ))}

              {activeTab === "saved" &&
                (savedMiniCourses.length === 0 ? (
                  <div className="rounded-2xl bg-white p-6 text-gray-500">
                    No saved resources yet.
                  </div>
                ) : (
                  <div className="space-y-5">
                    {savedMiniCourses.map((course) => (
                      <div
                        key={course.id}
                        className="rounded-2xl border border-gray-100 bg-white p-6"
                      >
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                          <div>
                            <p className="text-lg font-semibold text-[#0f172a]">
                              {course.title}
                            </p>
                            <p className="mt-2 line-clamp-2 text-sm text-[#475569]">
                              {course.description}
                            </p>
                            <div className="mt-3 flex flex-wrap gap-2 text-xs text-[#6b7280]">
                              {course.tags.map((tag) => (
                                <span
                                  key={tag}
                                  className="rounded-full bg-[#f3f4f6] px-3 py-1"
                                >
                                  {tag}
                                </span>
                              ))}
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleRemoveSavedCourse(course.id)}
                            className="rounded-full border border-red-200 bg-red-50 px-4 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-100"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ))}

              {activeTab === "mini" &&
                (savedMiniCourses.length === 0 ? (
                  <div className="rounded-2xl bg-white p-6 text-gray-500">
                    No saved mini-courses yet.
                  </div>
                ) : (
                  <div className="space-y-5">
                    {savedMiniCourses.map((course) => (
                      <button
                        key={course.id}
                        type="button"
                        onClick={() => handleSavedCourseClick(course)}
                        className="w-full rounded-2xl border border-gray-100 bg-white p-6 text-left transition hover:shadow-md"
                      >
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                          <div>
                            <p className="text-lg font-semibold text-[#0f172a]">
                              {course.title}
                            </p>
                            <p className="mt-2 line-clamp-2 text-sm text-[#475569]">
                              {course.description}
                            </p>
                            <div className="mt-3 flex flex-wrap gap-2 text-xs text-[#6b7280]">
                              {course.tags.map((tag) => (
                                <span
                                  key={tag}
                                  className="rounded-full bg-[#f3f4f6] px-3 py-1"
                                >
                                  {tag}
                                </span>
                              ))}
                            </div>
                          </div>
                          <div className="flex shrink-0 flex-col items-start gap-2 text-right sm:items-end">
                            <span className="text-sm font-semibold text-red-600">
                              Mini-Course
                            </span>
                            {course.views != null && (
                              <span className="text-xs text-[#6b7280]">
                                {course.views.toLocaleString()} views
                              </span>
                            )}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                ))}
            </div>
          </div>

          <div className="space-y-6">
            <div className="rounded-2xl border border-gray-100 bg-white p-6">
              <h2 className="mb-4 text-xl font-bold">Followed Courses</h2>

              <div className="space-y-3">
                {followedCourses.length === 0 ? (
                  <div className="rounded-2xl bg-[#f8fafc] p-4 text-sm text-[#475569]">
                    You are not following any courses yet.
                  </div>
                ) : (
                  followedCourses.map((course) => (
                    <div
                      key={course.code}
                      className="rounded-2xl bg-[#f8fafc] p-4"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="font-bold">{course.code}</p>
                          <p className="text-sm text-gray-500">{course.name}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleFollowedCourseRemove(course.code)}
                          className="rounded-full border border-red-200 bg-red-50 px-3 py-1 text-xs font-semibold text-red-700 transition hover:bg-red-100"
                        >
                          Unfollow
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <form onSubmit={handleAddFollowedCourse} className="mt-5 space-y-3">
                <div className="grid gap-3 sm:grid-cols-2">
                  <select
                    value={newFollowCourseCode}
                    onChange={(e) => handleFollowCourseCodeChange(e.target.value)}
                    className="w-full rounded-2xl border border-gray-300 bg-[#f8fafc] px-4 py-3 text-sm text-[#0f172a] outline-none transition focus:border-[#bb0d2f] focus:ring-2 focus:ring-[#bb0d2f]/20"
                  >
                    <option value="">Select Course ID</option>
                    {courseSuggestions.map((course) => (
                      <option key={course.code} value={course.code}>
                        {course.code} — {course.title}
                      </option>
                    ))}
                  </select>
                  <input
                    value={newFollowCourseName}
                    onChange={(e) => {
                      setNewFollowCourseName(e.target.value);
                      setFollowCourseError("");
                    }}
                    placeholder="Course title"
                    className="w-full rounded-2xl border border-gray-300 bg-[#f8fafc] px-4 py-3 text-sm text-[#0f172a] outline-none transition focus:border-[#bb0d2f] focus:ring-2 focus:ring-[#bb0d2f]/20"
                  />
                </div>
                {followCourseError && (
                  <div className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">
                    {followCourseError}
                  </div>
                )}
                <button
                  type="submit"
                  className="w-full rounded-xl bg-[#bb0d2f] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#9a0b27]"
                >
                  Follow Course
                </button>
              </form>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}