"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Navbar from "../components/Navbar";
import { BookOpen, Filter } from "lucide-react";
import { CourseLevelSection } from "../components/course-level-section";

type Course = {
  code: string;
  title: string;
  description?: string;
  department?: string;
  rating?: number;
  discussions?: number;
  professors?: string[];
};

type DisplayCourse = {
  courseCode: string;
  courseName: string;
  description: string;
  rating: number;
  discussions: number;
  professors: string[];
  isHighlighted?: boolean;
};

export default function CoursesPageClient() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [selectedDepartment, setSelectedDepartment] = useState<string>("All");
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  const searchQuery = searchParams.get("search")?.trim().toLowerCase() ?? "";

  useEffect(() => {
    const loadCourses = async () => {
      setLoading(true);

      try {
        const response = await fetch("/api/courses", {
          cache: "no-store",
        });

        if (!response.ok) {
          setCourses([]);
          setLoading(false);
          return;
        }

        const data = await response.json();
        setCourses(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error("Failed to fetch courses:", error);
        setCourses([]);
      } finally {
        setLoading(false);
      }
    };

    void loadCourses();
  }, []);

  const handleCourseClick = (courseCode: string) => {
    const encodedCourseCode = encodeURIComponent(courseCode);
    router.push(`/courses/${encodedCourseCode}`);
  };

  const departments = useMemo(() => {
    return [
      "All",
      ...new Set(
        courses.map((course) => course.code.split(" ")[0]).filter(Boolean)
      ),
    ];
  }, [courses]);

  const groupedCourses = useMemo(() => {
    const grouped: Record<string, { subtitle: string; courses: DisplayCourse[] }> =
      {};

    const getLevelLabel = (courseCode: string) => {
      const match = courseCode.match(/\b(\d{4})\b/);
      if (!match) return "Other";

      const firstDigit = match[1][0];

      if (firstDigit === "1") return "1000 Level";
      if (firstDigit === "2") return "2000 Level";
      if (firstDigit === "3") return "3000 Level";
      if (firstDigit === "4") return "4000 Level";
      return "Other";
    };

    const getSubtitle = (level: string) => {
      switch (level) {
        case "1000 Level":
          return "Foundational Courses";
        case "2000 Level":
          return "Intermediate Courses";
        case "3000 Level":
          return "Advanced Courses";
        case "4000 Level":
          return "Upper-Level Courses";
        default:
          return "Other Courses";
      }
    };

    const filteredCourses = courses.filter((course) => {
      const departmentMatch =
        selectedDepartment === "All" || course.code.startsWith(selectedDepartment);

      const searchableValues = [
        course.code,
        course.title,
        course.description ?? "",
        ...(course.professors ?? []),
      ];

      const searchMatch =
        !searchQuery ||
        searchableValues.some((value) =>
          value.toLowerCase().includes(searchQuery)
        );

      return departmentMatch && searchMatch;
    });

    filteredCourses.forEach((course) => {
      const level = getLevelLabel(course.code);

      if (!grouped[level]) {
        grouped[level] = {
          subtitle: getSubtitle(level),
          courses: [],
        };
      }

      grouped[level].courses.push({
        courseCode: course.code,
        courseName: course.title,
        description: course.description || "No course description available yet.",
        rating: course.rating ?? 0,
        discussions: course.discussions ?? 0,
        professors:
          course.professors && course.professors.length > 0
            ? course.professors
            : ["Instructor varies"],
      });
    });

    const orderedLevels = [
      "1000 Level",
      "2000 Level",
      "3000 Level",
      "4000 Level",
      "Other",
    ];

    const orderedGrouped: Record<
      string,
      { subtitle: string; courses: DisplayCourse[] }
    > = {};

    orderedLevels.forEach((level) => {
      if (grouped[level] && grouped[level].courses.length > 0) {
        orderedGrouped[level] = grouped[level];
      }
    });

    return orderedGrouped;
  }, [courses, searchQuery, selectedDepartment]);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <div className="mb-2 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <BookOpen className="h-8 w-8 text-foreground" />
              <h1 className="text-3xl font-bold text-foreground">
                Course Directory
              </h1>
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

        {loading ? (
          <div className="rounded-2xl bg-white p-8 text-center text-slate-500 shadow-sm">
            Loading courses...
          </div>
        ) : Object.keys(groupedCourses).length > 0 ? (
          Object.entries(groupedCourses).map(([level, data]) => (
            <CourseLevelSection
              key={level}
              level={level}
              subtitle={data.subtitle}
              courseCount={data.courses.length}
              courses={data.courses}
              onCourseClick={(courseCode) => handleCourseClick(courseCode)}
            />
          ))
        ) : (
          <div className="rounded-2xl bg-white p-8 text-center text-slate-500 shadow-sm">
            No courses found.
          </div>
        )}
      </main>
    </div>
  );
}