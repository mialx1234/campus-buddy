import { CourseCard } from "./course-card"

interface Course {
  courseCode: string
  courseName: string
  description: string
  rating: number
  discussions: number
  professors: string[]
  isHighlighted?: boolean
}

interface CourseLevelSectionProps {
  level: string
  subtitle: string
  courseCount: number
  courses: Course[]
  onCourseClick?: (courseCode: string, courseName: string) => void
}

export function CourseLevelSection({
  level,
  subtitle,
  courseCount,
  courses,
  onCourseClick,
}: CourseLevelSectionProps) {
  return (
    <section className="mb-10">
      {/* Section Header */}
      <div className="mb-4">
        <div className="flex items-center gap-3 mb-1">
          <h2 className="text-2xl font-bold text-foreground">{level}</h2>
          <span className="rounded-md bg-uga-red px-2 py-1 text-white text-xs">
            {courseCount} courses
          </span>
        </div>
        <p className="text-sm text-muted-foreground">{subtitle}</p>
      </div>

      {/* Course Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {courses.map((course) => (
          <CourseCard
            key={course.courseCode}
            {...course}
            onClick={() => onCourseClick?.(course.courseCode, course.courseName)}
          />
        ))}
      </div>
    </section>
  )
}
