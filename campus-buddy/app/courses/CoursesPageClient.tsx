"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Navbar from "../components/Navbar";
import { BookOpen, Filter } from "lucide-react";
import { CourseLevelSection } from "../components/course-level-section";

type ApiCourse = {
  code: string;
  title: string;
  description?: string;
  department?: string;
  rating?: number;
  discussions?: number;
  professors?: string[];
};

type CourseCardData = {
  courseCode: string;
  courseName: string;
  description: string;
  rating: number;
  discussions: number;
  professors: string[];
};

const levelSubtitleByLevel: Record<string, string> = {
  "1000 Level": "Foundational Courses",
  "2000 Level": "Intermediate Courses",
  "3000 Level": "Advanced Courses",
  "4000 Level": "Upper-Level Courses",
  "5000+ Level": "Graduate Courses",
  Other: "Special Topics",
};

const getLevelLabel = (courseCode: string) => {
  const match = courseCode.match(/\b(\d{4})\b/);
  if (!match) return "Other";

  const numericCode = Number(match[1]);
  if (Number.isNaN(numericCode)) return "Other";

  if (numericCode >= 5000) return "5000+ Level";
  const thousandLevel = Math.floor(numericCode / 1000) * 1000;
  if (thousandLevel >= 1000 && thousandLevel <= 4000) {
    return `${thousandLevel} Level`;
  }

  return "Other";
};

const compareLevelOrder = (a: string, b: string) => {
  const getRank = (label: string) => {
    if (label === "Other") return 9999;
    if (label === "5000+ Level") return 5000;
    const parsed = Number(label.split(" ")[0]);
    return Number.isNaN(parsed) ? 9998 : parsed;
  };

  return getRank(a) - getRank(b);
};

export default function CoursesPageClient() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [selectedDepartment, setSelectedDepartment] = useState<string>("All");
  const [courses, setCourses] = useState<ApiCourse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const searchQuery = searchParams.get("search")?.trim().toLowerCase() ?? "";

  useEffect(() => {
    const loadCourses = async () => {
      setIsLoading(true);
      setLoadError(null);

      try {
        const response = await fetch("/api/courses?limit=1000");
        if (!response.ok) {
          throw new Error("Failed to fetch courses");
        }

        const data = await response.json();
        setCourses(Array.isArray(data) ? (data as ApiCourse[]) : []);
      } catch {
        setCourses([]);
        setLoadError("Could not load courses right now.");
      } finally {
        setIsLoading(false);
      }
    };

    void loadCourses();
  }, []);

  const handleCourseClick = (courseCode: string) => {
    const encodedCourseCode = encodeURIComponent(courseCode);
    router.push(`/courses/${encodedCourseCode}`);
  };

  const departments = useMemo(
    () => [
      "All",
      ...new Set(
        courses
          .map((course) => course.department?.trim() || course.code.split(" ")[0])
          .filter(Boolean)
      ),
    ],
    [courses]
  );

  const filteredByLevel = useMemo(() => {
    const filtered: Record<string, { subtitle: string; courses: CourseCardData[] }> = {};

    courses.forEach((course) => {
      const courseCode = String(course.code ?? "").trim();
      const courseName = String(course.title ?? "").trim();
      if (!courseCode || !courseName) {
        return;
      }

      const courseDepartment = course.department?.trim() || courseCode.split(" ")[0];
      const professors = Array.isArray(course.professors) ? course.professors : [];
      const numericRating = Number(course.rating ?? 0);
      const discussionCount = Number(course.discussions ?? 0);
      const courseDescription = String(course.description ?? "").trim();

      const mappedCourse: CourseCardData = {
        courseCode,
        courseName,
        description: courseDescription || "No description available.",
        rating: Number.isFinite(numericRating)
          ? Math.round(numericRating * 10) / 10
          : 0,
        discussions: Number.isFinite(discussionCount) ? discussionCount : 0,
        professors,
      };

      const level = getLevelLabel(courseCode);

      const searchPool = [
        courseCode,
        courseName,
        courseDepartment,
        courseDescription,
        ...professors,
      ];

      const departmentMatch =
        selectedDepartment === "All" ||
        courseDepartment.toLowerCase() === selectedDepartment.toLowerCase() ||
        courseCode.startsWith(selectedDepartment);

      const searchMatch =
        !searchQuery ||
        searchPool.some((value) => value.toLowerCase().includes(searchQuery));

      if (!departmentMatch || !searchMatch) {
        return;
      }

      if (!filtered[level]) {
        filtered[level] = {
          subtitle: levelSubtitleByLevel[level] ?? "Course Listings",
          courses: [],
        };
      }

      filtered[level].courses.push(mappedCourse);
    });

    return Object.fromEntries(
      Object.entries(filtered)
        .sort(([first], [second]) => compareLevelOrder(first, second))
        .map(([level, data]) => [
          level,
          {
            subtitle: data.subtitle,
            courses: data.courses.sort((a, b) =>
              a.courseCode.localeCompare(b.courseCode)
            ),
          },
        ])
    );
  }, [courses, searchQuery, selectedDepartment]);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <div className="mb-2 flex items-center justify-between">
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
            Browse courses by level and open each course page for overview,
            discussions, and professor ratings.
          </p>
        </div>

        {isLoading ? (
          <p className="text-sm text-slate-500">Loading courses from database...</p>
        ) : loadError ? (
          <p className="text-sm text-red-600">{loadError}</p>
        ) : Object.keys(filteredByLevel).length === 0 ? (
          <p className="text-sm text-slate-500">No courses match your filters.</p>
        ) : (
          Object.entries(filteredByLevel).map(([level, data]) => (
            <CourseLevelSection
              key={level}
              level={level}
              subtitle={data.subtitle}
              courseCount={data.courses.length}
              courses={data.courses}
              onCourseClick={(courseCode) => handleCourseClick(courseCode)}
            />
          ))
        )}
      </main>
    </div>
  );
}