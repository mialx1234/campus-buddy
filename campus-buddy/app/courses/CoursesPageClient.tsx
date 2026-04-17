"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Navbar from "../components/Navbar";
import { BookOpen, Filter } from "lucide-react";
import { CourseLevelSection } from "../components/course-level-section";
import CourseDiscussionModal from "../components/CourseDiscussionModal";

const formatTimeAgo = (dateValue?: string) => {
  if (!dateValue) return "Just now";
  const timestamp = new Date(dateValue).getTime();
  if (Number.isNaN(timestamp)) return "Just now";

  const seconds = Math.floor((Date.now() - timestamp) / 1000);
  if (seconds < 60) return "Just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
};

interface DiscussionPost {
  id: string;
  title: string;
  description: string;
  author: string;
  timeAgo: string;
  comments: number;
  votes: number;
  tags: string[];
}

interface Comment {
  id: string;
  author: string;
  body: string;
  timestamp: string;
}

interface DiscussionApiItem {
  id: string;
  title: string;
  description?: string;
  content?: string;
  author: string;
  timeDate?: string;
  createdAt?: string;
  comments?: number;
  votes?: number;
  likes?: number;
  tags?: string[];
}

interface CommentApiItem {
  id: string;
  author: string;
  body: string;
  timeDate?: string;
  createdAt?: string;
}

const coursesData = {
  "1000 Level": {
    subtitle: "Foundational Courses",
    courses: [
      {
        courseCode: "CSCI 1301",
        courseName: "Introduction to Programming",
        description: "Fundamentals of programming using Java",
        rating: 4.5,
        discussions: 245,
        professors: ["Dr. Smith", "Dr. Johnson"],
      },
      {
        courseCode: "CSCI 1302",
        courseName: "Software Development",
        description: "Object-oriented programming and software design",
        rating: 4.2,
        discussions: 189,
        professors: ["Prof. John Smith", "Dr. Williams"],
      },
      {
        courseCode: "MATH 1113",
        courseName: "Pre-Calculus",
        description: "Functions, trigonometry, and analytical geometry",
        rating: 3.9,
        discussions: 312,
        professors: ["Dr. Davis", "Dr. Brown"],
      },
    ],
  },
  "2000 Level": {
    subtitle: "Intermediate Courses",
    courses: [
      {
        courseCode: "CSCI 2610",
        courseName: "Discrete Mathematics",
        description: "Logic, sets, relations, and graph theory",
        rating: 4.1,
        discussions: 156,
        professors: ["Dr. Anderson", "Dr. Martinez"],
      },
      {
        courseCode: "CSCI 2670",
        courseName: "Data Structures",
        description: "Advanced data structures and algorithms",
        rating: 4.6,
        discussions: 203,
        professors: ["Dr. Garcia", "Dr. Lee"],
      },
      {
        courseCode: "MATH 2250",
        courseName: "Calculus I",
        description: "Limits, derivatives, and integration",
        rating: 4.0,
        discussions: 278,
        professors: ["Dr. Taylor", "Dr. White"],
        isHighlighted: true,
      },
    ],
  },
  "3000 Level": {
    subtitle: "Advanced Courses",
    courses: [
      {
        courseCode: "CSCI 3030",
        courseName: "Computing Ethics & Society",
        description: "Ethical implications of computing technologies",
        rating: 4.3,
        discussions: 134,
        professors: ["Dr. Moore", "Dr. Jackson"],
      },
      {
        courseCode: "CSCI 3360",
        courseName: "Data Science I",
        description: "Introduction to data analysis and machine learning",
        rating: 4.7,
        discussions: 198,
        professors: ["Dr. Harris", "Dr. Clark"],
      },
      {
        courseCode: "CSCI 3410",
        courseName: "Database Management",
        description: "Relational databases and SQL programming",
        rating: 4.4,
        discussions: 167,
        professors: ["Dr. Lewis", "Dr. Robinson"],
      },
    ],
  },
};

const initialCourseDiscussions: Record<string, DiscussionPost[]> = {
  "CSCI 1301": [
    {
      id: "csci1301-1",
      title: "Need help with Java loops",
      description: "I am stuck on nested for loops in the CSCI 1301 lab. Can someone share a simple example?",
      author: "Alex W.",
      timeAgo: "45m ago",
      comments: 3,
      votes: 12,
      tags: ["Java", "Loops"],
    },
    {
      id: "csci1301-2",
      title: "Best resources for studying recursion",
      description: "What is the easiest way to learn recursion before the next quiz?",
      author: "Mia T.",
      timeAgo: "2h ago",
      comments: 5,
      votes: 18,
      tags: ["Recursion", "Study Tips"],
    },
  ],
  "CSCI 1302": [
    {
      id: "csci1302-1",
      title: "Project idea for software development",
      description: "Does anyone have a good project idea for CSCI 1302 that uses APIs?",
      author: "Jordan S.",
      timeAgo: "1h ago",
      comments: 4,
      votes: 8,
      tags: ["Projects", "APIs"],
    },
  ],
  "CSCI 2670": [
    {
      id: "csci2670-1",
      title: "Help understanding linked lists",
      description: "Can someone explain the difference between singly and doubly linked lists?",
      author: "Sam K.",
      timeAgo: "3h ago",
      comments: 2,
      votes: 10,
      tags: ["Data Structures", "Linked Lists"],
    },
  ],
  "MATH 2250": [
    {
      id: "math2250-1",
      title: "Study group for integrals",
      description: "Looking for classmates to practice integration problems before the next exam.",
      author: "Priya R.",
      timeAgo: "30m ago",
      comments: 6,
      votes: 15,
      tags: ["Calculus", "Study Group"],
    },
  ],
};

const initialComments: Record<string, Comment[]> = {
  "csci1301-1": [
    { id: "c1", author: "Jordan", body: "Try using a nested for loop with clear variable names.", timestamp: "15m ago" },
    { id: "c2", author: "Ava", body: "I also struggled until I drew the loop structure on paper.", timestamp: "10m ago" },
  ],
  "csci1301-2": [
    { id: "c3", author: "Leo", body: "Recursion is easiest if you solve the base case first.", timestamp: "25m ago" },
  ],
  "csci1302-1": [
    { id: "c4", author: "Nina", body: "A note app or quiz app works well for API practice.", timestamp: "20m ago" },
  ],
  "csci2670-1": [
    { id: "c5", author: "Maya", body: "Singly goes one direction, doubly can traverse both.", timestamp: "50m ago" },
  ],
  "math2250-1": [
    { id: "c6", author: "Ethan", body: "I'm meeting at Miller Hall at 5 pm if you want to join.", timestamp: "5m ago" },
  ],
};

export default function CoursesPageClient() {
  const [selectedDepartment, setSelectedDepartment] = useState<string>("All");
  const [selectedCourseCode, setSelectedCourseCode] = useState<string | null>(null);
  const [selectedCourseName, setSelectedCourseName] = useState<string | null>(null);
  const [selectedDiscussionId, setSelectedDiscussionId] = useState<string | null>(null);
  const [isDiscussionOpen, setIsDiscussionOpen] = useState(false);
  const [currentUsername, setCurrentUsername] = useState("You");
  const [courseDiscussions, setCourseDiscussions] = useState<Record<string, DiscussionPost[]>>(initialCourseDiscussions);
  const [commentsByDiscussion, setCommentsByDiscussion] = useState<Record<string, Comment[]>>(initialComments);
  const [isLoadingDiscussions, setIsLoadingDiscussions] = useState(false);
  const searchParams = useSearchParams();
  const searchQuery = searchParams.get("search")?.trim().toLowerCase() ?? "";

  useEffect(() => {
    const username = localStorage.getItem("username") || "You";
    setCurrentUsername(username);
  }, []);

  const fetchCourseDiscussions = async (courseCode: string) => {
    setIsLoadingDiscussions(true);
    try {
      const response = await fetch(`/api/discussions?courseCode=${encodeURIComponent(courseCode)}`);
      if (!response.ok) {
        return;
      }

      const data = await response.json();
      const mapped: DiscussionPost[] = Array.isArray(data)
        ? (data as DiscussionApiItem[]).map((item) => ({
            id: String(item.id),
            title: item.title,
            description: item.description ?? item.content ?? "",
            author: item.author,
            timeAgo: formatTimeAgo(item.timeDate ?? item.createdAt),
            comments: item.comments ?? 0,
            votes: item.votes ?? item.likes ?? 0,
            tags: Array.isArray(item.tags) ? item.tags : [],
          }))
        : [];

      setCourseDiscussions((prev) => ({ ...prev, [courseCode]: mapped }));
      setSelectedDiscussionId(mapped[0]?.id ?? null);
    } catch {
      // Keep existing local fallback state when API call fails.
    } finally {
      setIsLoadingDiscussions(false);
    }
  };

  const fetchDiscussionComments = async (discussionId: string) => {
    try {
      const response = await fetch(`/api/discussions/${encodeURIComponent(discussionId)}/comments`);
      if (!response.ok) {
        return;
      }

      const data = await response.json();
      const mapped: Comment[] = Array.isArray(data)
        ? (data as CommentApiItem[]).map((item) => ({
            id: String(item.id),
            author: item.author,
            body: item.body,
            timestamp: formatTimeAgo(item.timeDate ?? item.createdAt),
          }))
        : [];

      setCommentsByDiscussion((prev) => ({ ...prev, [discussionId]: mapped }));
    } catch {
      // Keep local fallback comments.
    }
  };

  const handleCourseClick = (courseCode: string, courseName: string) => {
    setSelectedCourseCode(courseCode);
    setSelectedCourseName(courseName);
    setIsDiscussionOpen(true);
    const courseDiscussion = courseDiscussions[courseCode]?.[0];
    setSelectedDiscussionId(courseDiscussion?.id ?? null);
    void fetchCourseDiscussions(courseCode);
  };

  const handleSelectDiscussion = (discussionId: string) => {
    setSelectedDiscussionId(discussionId);
    if (!commentsByDiscussion[discussionId]) {
      void fetchDiscussionComments(discussionId);
    }
  };

  const handleAddComment = async (discussionId: string, body: string) => {
    try {
      const response = await fetch(`/api/discussions/${encodeURIComponent(discussionId)}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ author: currentUsername, body }),
      });

      if (!response.ok) {
        return;
      }

      const created = await response.json();
      setCommentsByDiscussion((prev) => ({
        ...prev,
        [discussionId]: [
          ...(prev[discussionId] ?? []),
          {
            id: String(created.id),
            author: created.author,
            body: created.body,
            timestamp: formatTimeAgo(created.timeDate ?? created.createdAt),
          },
        ],
      }));

      if (selectedCourseCode) {
        setCourseDiscussions((prev) => ({
          ...prev,
          [selectedCourseCode]: (prev[selectedCourseCode] ?? []).map((discussion) =>
            discussion.id === discussionId
              ? { ...discussion, comments: (discussion.comments ?? 0) + 1 }
              : discussion
          ),
        }));
      }
    } catch {
      // Ignore request failures to avoid blocking UI.
    }
  };

  const handleDeleteComment = async (discussionId: string, commentId: string) => {
    try {
      const response = await fetch(
        `/api/discussions/${encodeURIComponent(discussionId)}/comments/${encodeURIComponent(commentId)}`,
        { method: "DELETE" }
      );

      if (!response.ok) {
        return;
      }

      setCommentsByDiscussion((prev) => {
        const discussionComments = prev[discussionId] ?? [];
        return {
          ...prev,
          [discussionId]: discussionComments.filter((comment) => comment.id !== commentId),
        };
      });

      if (selectedCourseCode) {
        setCourseDiscussions((prev) => ({
          ...prev,
          [selectedCourseCode]: (prev[selectedCourseCode] ?? []).map((discussion) =>
            discussion.id === discussionId
              ? { ...discussion, comments: Math.max((discussion.comments ?? 0) - 1, 0) }
              : discussion
          ),
        }));
      }
    } catch {
      // Ignore request failures to avoid blocking UI.
    }
  };

  const handleCreateDiscussion = async (courseCode: string, title: string, description: string) => {
    try {
      const response = await fetch("/api/discussions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          author: currentUsername,
          relatedCourse: courseCode,
          tags: [courseCode],
        }),
      });

      if (!response.ok) {
        return;
      }

      const created = await response.json();
      const newDiscussion: DiscussionPost = {
        id: String(created.id),
        title: created.title,
        description: created.description ?? created.content ?? "",
        author: created.author,
        timeAgo: formatTimeAgo(created.timeDate ?? created.createdAt),
        comments: created.comments ?? 0,
        votes: created.votes ?? created.likes ?? 0,
        tags: Array.isArray(created.tags) ? created.tags : [],
      };

      setCourseDiscussions((prev) => ({
        ...prev,
        [courseCode]: [newDiscussion, ...(prev[courseCode] ?? [])],
      }));
      setSelectedDiscussionId(newDiscussion.id);
      setCommentsByDiscussion((prev) => ({ ...prev, [newDiscussion.id]: [] }));
    } catch {
      // Ignore request failures to avoid blocking UI.
    }
  };

  const handleDeleteDiscussion = async (discussionId: string) => {
    const discussionToDelete = courseDiscussions[selectedCourseCode ?? ""]?.find((discussion) => discussion.id === discussionId);
    if (!discussionToDelete || discussionToDelete.author !== currentUsername) {
      return;
    }

    try {
      const response = await fetch(`/api/discussions/${encodeURIComponent(discussionId)}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        return;
      }
    } catch {
      return;
    }

    setCourseDiscussions((prev) => {
      const updated = { ...prev };
      const coursePosts = updated[selectedCourseCode ?? ""]?.filter((discussion) => discussion.id !== discussionId) ?? [];
      if (selectedCourseCode) {
        updated[selectedCourseCode] = coursePosts;
      }

      if (selectedDiscussionId === discussionId) {
        setSelectedDiscussionId(coursePosts[0]?.id ?? null);
      }

      return updated;
    });

    setCommentsByDiscussion((prev) => {
      const updated = { ...prev };
      delete updated[discussionId];
      return updated;
    });
  };

  const handleCloseDiscussion = () => {
    setIsDiscussionOpen(false);
    setSelectedCourseCode(null);
    setSelectedCourseName(null);
    setSelectedDiscussionId(null);
  };

  const departments = ["All", ...new Set(
    Object.values(coursesData).flatMap(level => 
      level.courses.map(course => course.courseCode.split(' ')[0])
    )
  )];

  const getFilteredCourses = () => {
    const filtered: Record<string, { subtitle: string; courses: typeof coursesData["1000 Level"]["courses"] }> = {};

    Object.entries(coursesData).forEach(([level, data]) => {
      const filteredCourses = data.courses.filter((course) => {
        const departmentMatch =
          selectedDepartment === "All" || course.courseCode.startsWith(selectedDepartment);

        const searchMatch =
          !searchQuery ||
          [
            course.courseCode,
            course.courseName,
            course.description,
            ...course.professors,
          ].some((value) => value.toLowerCase().includes(searchQuery));

        return departmentMatch && searchMatch;
      });

      if (filteredCourses.length > 0) {
        filtered[level] = {
          subtitle: data.subtitle,
          courses: filteredCourses,
        };
      }
    });

    return filtered;
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-3">
              <BookOpen className="h-8 w-8 text-foreground" />
              <h1 className="text-3xl font-bold text-foreground">Course Directory</h1>
            </div>
            <div className="flex items-center gap-3">
              <Filter className="h-5 w-5 text-muted-foreground" />
              <select
                value={selectedDepartment}
                onChange={(e) => setSelectedDepartment(e.target.value)}
                className="rounded-md border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-uga-red"
              >
                {departments.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept === "All" ? "All Departments" : dept}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <p className="text-muted-foreground">
            Browse courses by level and join the discussion
          </p>
        </div>

        {Object.entries(getFilteredCourses()).map(([level, data]) => (
          <CourseLevelSection
            key={level}
            level={level}
            subtitle={data.subtitle}
            courseCount={data.courses.length}
            courses={data.courses}
            onCourseClick={handleCourseClick}
          />
        ))}

        {isDiscussionOpen && selectedCourseCode && selectedCourseName && (
          <CourseDiscussionModal
            courseCode={selectedCourseCode}
            courseName={selectedCourseName}
            discussions={isLoadingDiscussions ? [] : courseDiscussions[selectedCourseCode] ?? []}
            selectedDiscussionId={selectedDiscussionId}
            commentsByDiscussion={commentsByDiscussion}
            currentUsername={currentUsername}
            onClose={handleCloseDiscussion}
            onSelectDiscussion={handleSelectDiscussion}
            onAddComment={handleAddComment}
            onCreateDiscussion={handleCreateDiscussion}
            onDeleteDiscussion={handleDeleteDiscussion}
            onDeleteComment={handleDeleteComment}
          />
        )}
      </main>
    </div>
  );
}
