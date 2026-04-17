"use client";

import { useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Navbar from "../components/Navbar";
import { BookOpen, Filter } from "lucide-react";
import { CourseLevelSection } from "../components/course-level-section";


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

export default function CoursesPageClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [selectedDepartment, setSelectedDepartment] = useState<string>("All");

  const searchQuery = searchParams.get("search")?.trim().toLowerCase() ?? "";

  const handleCourseClick = (courseCode: string) => {
    const encodedCourseCode = encodeURIComponent(courseCode);
    router.push(`/courses/${encodedCourseCode}`);
  };

  const departments = [
    "All",
    ...new Set(
      Object.values(coursesData).flatMap((level) =>
        level.courses.map((course) => course.courseCode.split(" ")[0])
      )
    ),
  ];

  const getFilteredCourses = () => {
    const filtered: Record<
      string,
      { subtitle: string; courses: typeof coursesData["1000 Level"]["courses"] }
    > = {};

    Object.entries(coursesData).forEach(([level, data]) => {
      const filteredCourses = data.courses.filter((course) => {
        const departmentMatch =
          selectedDepartment === "All" ||
          course.courseCode.startsWith(selectedDepartment);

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

        {Object.entries(getFilteredCourses()).map(([level, data]) => (
          <CourseLevelSection
            key={level}
            level={level}
            subtitle={data.subtitle}
            courseCount={data.courses.length}
            courses={data.courses}
            onCourseClick={(courseCode) => handleCourseClick(courseCode)}
          />
        ))}
      </main>
    </div>
  );
}