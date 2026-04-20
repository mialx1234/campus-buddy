"use client";

import { Suspense, useEffect, useState, type MouseEvent } from "react";
import { useSearchParams } from "next/navigation";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { miniCoursesTopics, miniCourses, popularMiniCourses } from "../mockData";
import { Play, Eye, Filter, Search, BookOpen, GraduationCap } from "lucide-react";

interface MiniCourse {
  id: number | string;
  title: string;
  description: string;
  author: string;
  views?: number;
  duration?: string;
  tags: string[];
  topic: string;
  preview?: boolean;
  thumbnail?: string;
  videoId?: string;
}

interface PopularMiniCourse {
  id: number;
  title: string;
  author: string;
  views: number;
  tag: string;
  videoId?: string;
}

function VideoThumbnail({ duration, preview, thumbnail }: { duration?: string; preview?: boolean; thumbnail?: string }) {
  return (
    <div className="relative w-full aspect-video rounded-t-lg overflow-hidden bg-gradient-to-br from-slate-800 to-slate-900">
      {thumbnail ? (
        <img src={thumbnail} alt="Video thumbnail" className="absolute inset-0 h-full w-full object-cover" />
      ) : (
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:30px_30px]" />
      )}
      <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 w-20 h-20 rounded-full bg-slate-600 opacity-10" />
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-14 h-14 rounded-full bg-red-600 flex items-center justify-center shadow-lg">
        <Play className="w-6 h-6 text-white" />
      </div>
      <div className="absolute bottom-2 right-2 bg-black/80 text-white text-xs font-semibold px-2 py-1 rounded">
        {duration || "N/A"}
      </div>
      {preview && (
        <div className="absolute top-2 right-2 bg-black/75 text-white text-xs font-semibold px-2 py-1 rounded">
          Preview
        </div>
      )}
    </div>
  );
}

function CourseCard({ course, isSaved, onToggleSave }: { course: MiniCourse; isSaved: boolean; onToggleSave: (course: MiniCourse) => void }) {
  const [hovered, setHovered] = useState(false);

  const handleClick = () => {
    if ((course as any).videoId) {
      window.open(`https://www.youtube.com/watch?v=${(course as any).videoId}`, "_blank");
    }
  };

  const handleSaveClick = (event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    onToggleSave(course);
  };

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={handleClick}
      className={`bg-card rounded-lg overflow-hidden flex flex-col transition-all duration-200 cursor-pointer ${
        hovered ? "shadow-lg -translate-y-1" : "shadow-sm"
      }`}
    >
      <VideoThumbnail duration={course.duration} preview={course.preview} thumbnail={(course as any).thumbnail} />
      <div className="p-4 flex flex-col gap-3 flex-1">
        <h3 className="text-lg font-bold text-foreground leading-tight">
          {course.title}
        </h3>
        <p className="text-sm text-muted-foreground leading-relaxed line-clamp-2">
          {course.description}
        </p>
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold text-red-600">
            by {course.author}
          </span>
          <span className="flex items-center gap-1 text-sm text-muted-foreground">
            <Eye className="w-4 h-4" /> {(course.views ?? 0).toLocaleString()}
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          {course.tags.map(tag => (
            <span key={tag} className="text-xs font-medium text-foreground bg-muted border border-border rounded px-2 py-1">
              {tag}
            </span>
          ))}
        </div>
        <button
          type="button"
          onClick={handleSaveClick}
          className={`mt-3 rounded-full px-4 py-2 text-sm font-semibold transition ${
            isSaved
              ? "bg-red-600 text-white hover:bg-red-700"
              : "bg-white text-red-600 border border-red-200 hover:bg-red-50"
          }`}
        >
          {isSaved ? "Saved" : "Save"}
        </button>
      </div>
    </div>
  );
}

function PopularCard({ course }: { course: PopularMiniCourse }) {
  const [hovered, setHovered] = useState(false);

  const handleClick = () => {
    if (course.videoId) {
      window.open(`https://www.youtube.com/watch?v=${course.videoId}`, "_blank");
    }
  };

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={handleClick}
      className={`bg-card p-4 rounded-lg flex flex-col gap-3 cursor-pointer transition-all duration-200 flex-1 min-w-0 ${
        hovered ? "shadow-md -translate-y-1" : "shadow-sm"
      }`}
    >
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-lg bg-red-600 flex items-center justify-center flex-shrink-0">
          <Play className="w-4 h-4 text-white" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-sm font-bold text-foreground leading-tight">{course.title}</div>
          <div className="text-xs text-muted-foreground mt-1">{course.author}</div>
        </div>
      </div>
      <div className="flex items-center justify-between">
        <span className="text-xs text-muted-foreground">{course.views.toLocaleString()} views</span>
        <span className="text-xs font-medium text-foreground bg-muted border border-border rounded px-2 py-1">
          {course.tag}
        </span>
      </div>
    </div>
  );
}

interface CreateMiniCourseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (subject: string) => void;
  isLoading: boolean;
  existingTopics: string[];
}

function CreateMiniCourseModal({ isOpen, onClose, onSubmit, isLoading, existingTopics }: CreateMiniCourseModalProps) {
  const [subject, setSubject] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!subject.trim()) {
      setError("Please enter a subject name");
      return;
    }

    // Check if subject already exists (case-insensitive)
    const subjectLower = subject.trim().toLowerCase();
    const exists = existingTopics.some(topic => topic.toLowerCase() === subjectLower);

    if (exists) {
      setError("This subject already exists");
      return;
    }

    onSubmit(subject.trim());
    setSubject("");
  };

  const handleClose = () => {
    setSubject("");
    setError("");
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-card rounded-lg p-6 w-full max-w-md shadow-lg">
        <h2 className="text-xl font-bold text-foreground mb-4">
          Create a New Mini-Course Subject
        </h2>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="subject" className="block text-sm font-medium text-foreground mb-2">
              Subject Name
            </label>
            <input
              id="subject"
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g., Web Development, Cloud Computing..."
              className="w-full px-4 py-2 border border-border rounded-lg bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-red-600"
              disabled={isLoading}
            />
            {error && (
              <p className="text-red-600 text-sm mt-2">{error}</p>
            )}
            <p className="text-xs text-muted-foreground mt-1">
              Enter a subject you'd like to learn about. We'll search YouTube for relevant tutorials.
            </p>
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={handleClose}
              disabled={isLoading}
              className="flex-1 px-4 py-2 border border-border rounded-lg text-foreground font-semibold hover:bg-muted transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg font-semibold hover:bg-red-700 transition-colors disabled:opacity-50"
            >
              {isLoading ? "Creating..." : "Create"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function MiniCoursesPageContent() {
  const searchParams = useSearchParams();
  const initialSearch = searchParams.get("search") ?? "";
  const [activeTopic, setActiveTopic] = useState("All Topics");
  const [search, setSearch] = useState(initialSearch);
  const [youtubeCourses, setYouTubeCourses] = useState<MiniCourse[]>([]);
  const [savedCourses, setSavedCourses] = useState<MiniCourse[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      return JSON.parse(localStorage.getItem("savedMiniCourses") ?? "[]");
    } catch {
      return [];
    }
  });
  const [customTopics, setCustomTopics] = useState<string[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      return JSON.parse(localStorage.getItem("customMiniCourseTopics") ?? "[]");
    } catch {
      return [];
    }
  });
  const [isYoutubeLoading, setIsYoutubeLoading] = useState(false);
  const [youtubeError, setYoutubeError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isCreatingTopic, setIsCreatingTopic] = useState(false);

  // Load custom topics from database on mount
  useEffect(() => {
    const loadCustomTopics = async () => {
      try {
        const response = await fetch("/api/minicourses");
        if (response.ok) {
          const data = await response.json();
          const subjects = data.map((item: any) => item.subject);
          setCustomTopics(subjects);
          localStorage.setItem("customMiniCourseTopics", JSON.stringify(subjects));
        }
      } catch (error) {
        console.error("Error loading custom topics:", error);
      }
    };
    loadCustomTopics();
  }, []);

  useEffect(() => {
    localStorage.setItem("savedMiniCourses", JSON.stringify(savedCourses));
  }, [savedCourses]);

  useEffect(() => {
    localStorage.setItem("customMiniCourseTopics", JSON.stringify(customTopics));
  }, [customTopics]);

  const handleCreateMiniCourse = async (subject: string) => {
    setIsCreatingTopic(true);
    try {
      const response = await fetch("/api/minicourses", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ subject }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to create mini course subject");
      }

      const newSubject = await response.json();
      
      // Add the new topic to custom topics
      const updatedTopics = [...customTopics, newSubject.subject];
      setCustomTopics(updatedTopics);
      localStorage.setItem("customMiniCourseTopics", JSON.stringify(updatedTopics));
      
      // Set the active topic to the newly created one
      setActiveTopic(newSubject.subject);
      setIsModalOpen(false);
    } catch (error) {
      console.error("Error creating mini-course subject:", error);
      alert(error instanceof Error ? error.message : "Failed to create mini course subject");
    } finally {
      setIsCreatingTopic(false);
    }
  };

  const handleToggleSaveCourse = (course: MiniCourse) => {
    setSavedCourses((prev) => {
      const alreadySaved = prev.some((saved) => String(saved.id) === String(course.id));
      const nextSaved = alreadySaved
        ? prev.filter((saved) => String(saved.id) !== String(course.id))
        : [...prev, course];
      localStorage.setItem("savedMiniCourses", JSON.stringify(nextSaved));
      return nextSaved;
    });
  };

  useEffect(() => {
    const query =
      activeTopic === "All Topics"
        ? "college mini course tutorial"
        : `${activeTopic} tutorial`;

    setIsYoutubeLoading(true);
    setYoutubeError(null);
    setYouTubeCourses([]);

    fetch(`/api/youtube?q=${encodeURIComponent(query)}`)
      .then(async res => {
        if (!res.ok) {
          const errorBody = await res.json().catch(() => null);
          throw new Error(errorBody?.error || "Unable to load YouTube results.");
        }
        return res.json();
      })
      .then((data: MiniCourse[]) => setYouTubeCourses(data))
      .catch(error => setYoutubeError(error.message ?? "Failed to fetch YouTube data."))
      .finally(() => setIsYoutubeLoading(false));
  }, [activeTopic]);

  const sourceCourses = youtubeCourses.length > 0 ? youtubeCourses : miniCourses;

  const filtered = sourceCourses.filter(c => {
    const matchTopic =
      youtubeCourses.length > 0 ||
      activeTopic === "All Topics" ||
      c.topic === activeTopic;
    const matchSearch =
      !search ||
      c.title.toLowerCase().includes(search.toLowerCase()) ||
      c.author.toLowerCase().includes(search.toLowerCase()) ||
      c.tags.some(t => t.toLowerCase().includes(search.toLowerCase()));
    return matchTopic && matchSearch;
  });

  const isCourseSaved = (course: MiniCourse) => savedCourses.some((saved) => String(saved.id) === String(course.id));

  // Get top 4 videos by views for the current topic
  const topPopularVideos: PopularMiniCourse[] = youtubeCourses
    .sort((a, b) => (b.views ?? 0) - (a.views ?? 0))
    .slice(0, 4)
    .map((course, index) => ({
      id: index,
      title: course.title,
      author: course.author,
      views: course.views ?? 0,
      tag: course.tags?.[0] ?? "Tutorial",
      videoId: course.videoId || String(course.id),
    }));

  // Use popular videos if available, otherwise use mock data
  const displayPopularVideos = topPopularVideos.length > 0 ? topPopularVideos : popularMiniCourses;

  // Combine default topics with custom topics
  const allTopics = miniCoursesTopics.concat(customTopics);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Hero Banner */}
        <div className="bg-card border-b border-border p-8 mb-8 rounded-lg">
          <div className="flex items-center gap-3 mb-2">
            <GraduationCap className="w-7 h-7 text-red-600" />
            <h1 className="text-3xl font-bold text-foreground">
              Mini-Courses
            </h1>
          </div>
          <p className="text-muted-foreground">
            Student-created tutorials, guides, and walkthroughs to help you master new skills
          </p>
        </div>

        {/* Main Layout */}
        <div className="flex gap-8">
          {/* Sidebar */}
          <aside className="w-56 bg-card rounded-lg p-5 shadow-sm sticky top-20 h-fit">
            <div className="flex items-center gap-2 mb-4">
              <Filter className="w-4 h-4 text-red-600" />
              <span className="font-bold text-sm text-foreground">Filter by Topic</span>
            </div>
            <div className="flex flex-col gap-2 mb-6">
              {allTopics.map(topic => (
                <button
                  key={topic}
                  onClick={() => setActiveTopic(topic)}
                  className={`text-left px-3 py-2 rounded text-sm font-medium transition-colors ${
                    activeTopic === topic
                      ? "bg-red-600 text-white"
                      : "bg-transparent text-foreground border border-border hover:bg-muted"
                  }`}
                >
                  {topic}
                </button>
              ))}
            </div>
            <button
              onClick={() => setIsModalOpen(true)}
              className="w-full bg-red-600 text-white rounded px-4 py-2 font-semibold hover:bg-red-700 transition-colors"
            >
              Create Mini-Course
            </button>
          </aside>

          {/* Content */}
          <div className="flex-1">
            {/* Search */}
            <div className="mb-6">
              <div className="relative max-w-md">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Search courses, authors, tags..."
                  className="w-full pl-10 pr-4 py-2 border border-border rounded-lg bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-red-600"
                />
              </div>
            </div>

            {/* Count */}
            {isYoutubeLoading && (
              <p className="text-sm text-muted-foreground mb-4">
                Loading YouTube mini-courses for "{activeTopic === "All Topics" ? "general topics" : activeTopic}"...
              </p>
            )}
            {youtubeError && (
              <p className="text-sm text-red-500 mb-4">
                Unable to load YouTube results. Showing sample mini-courses instead.
              </p>
            )}
            {youtubeCourses.length > 0 && !isYoutubeLoading && (
              <p className="text-sm text-muted-foreground mb-4">
                Showing YouTube mini-courses for "{activeTopic === "All Topics" ? "general topics" : activeTopic}".
              </p>
            )}
            <p className="text-sm text-muted-foreground mb-4">
              Showing {filtered.length} mini-course{filtered.length !== 1 ? "s" : ""}
            </p>

            {/* Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
              {filtered.map(course => (
                <CourseCard
                  key={course.id}
                  course={course}
                  isSaved={isCourseSaved(course)}
                  onToggleSave={handleToggleSaveCourse}
                />
              ))}
              {filtered.length === 0 && (
                <div className="col-span-full py-16 text-center text-muted-foreground">
                  No mini-courses found for "{search || activeTopic}".
                </div>
              )}
            </div>

            {/* Popular This Week */}
            <section>
              <h2 className="text-2xl font-bold text-foreground mb-4">
                Popular This Week
              </h2>
              <div className="flex gap-4 flex-wrap">
                {displayPopularVideos.map(c => <PopularCard key={c.id} course={c} />)}
              </div>
            </section>
          </div>
        </div>
      </main>
      <Footer />
      <CreateMiniCourseModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleCreateMiniCourse}
        isLoading={isCreatingTopic}
        existingTopics={allTopics}
      />
    </div>
  );
}

export default function MiniCoursesPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background" />}>
      <MiniCoursesPageContent />
    </Suspense>
  );
}