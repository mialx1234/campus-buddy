import Navbar from "../components/Navbar";
import { BookOpen } from "lucide-react";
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
}

export default function CoursesPage() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="container mx-auto px-4 py-8">
        {/* Page Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <BookOpen className="h-8 w-8 text-foreground" />
            <h1 className="text-3xl font-bold text-foreground">Course Directory</h1>
          </div>
          <p className="text-muted-foreground">
            Browse courses by level and join the discussion
          </p>
        </div>

        {/* Course Levels */}
        {Object.entries(coursesData).map(([level, data]) => (
          <CourseLevelSection
            key={level}
            level={level}
            subtitle={data.subtitle}
            courseCount={data.courses.length}
            courses={data.courses}
          />
        ))}
      </main>
    </div>
  )
}
