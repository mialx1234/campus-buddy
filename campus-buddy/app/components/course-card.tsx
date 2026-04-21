import { Star, MessageSquare, Users } from "lucide-react"

function cn(...classes: Array<string | boolean | undefined | null>) {
  return classes.filter(Boolean).join(" ")
}

interface CourseCardProps {
  courseCode: string
  courseName: string
  description: string
  rating: number
  discussions: number
  professors: string[]
  isHighlighted?: boolean
  onClick?: () => void
}

export function CourseCard({
  courseCode,
  courseName,
  description,
  rating,
  discussions,
  professors,
  isHighlighted = false,
  onClick,
}: CourseCardProps) {
  const visibleProfessors = professors.slice(0, 3)
  const hasMoreProfessors = professors.length > 3

  return (
    <article
      onClick={onClick}
      className={cn(
        "group cursor-pointer overflow-hidden rounded-[1.5rem] border border-[#BA0C2F]/25 bg-white p-5 transition-all duration-200 hover:-translate-y-1 hover:border-[#BA0C2F] hover:bg-[#BA0C2F] hover:shadow-[0_18px_40px_rgba(107,114,128,0.22)]",
        isHighlighted && "ring-2 ring-[#BA0C2F]/15"
      )}
    >
      <div className="mb-4 flex items-start justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold tracking-tight text-[#111827] transition-colors duration-200 group-hover:text-white">
            {courseCode}
          </h3>
          <p className="mt-1 text-sm text-[#6b7280] transition-colors duration-200 group-hover:text-white/80">
            {courseName}
          </p>
        </div>

        <div className="inline-flex items-center gap-1.5 rounded-full border border-[#BA0C2F]/15 bg-[#fff8f9] px-3 py-1 transition-colors duration-200 group-hover:border-white/20 group-hover:bg-white/10">
          <Star className="h-3.5 w-3.5 fill-[#BA0C2F] text-[#BA0C2F] transition-colors duration-200 group-hover:fill-white group-hover:text-white" />
          <span className="text-sm font-semibold text-[#111827] transition-colors duration-200 group-hover:text-white">
            {rating}
          </span>
        </div>
      </div>

      <p className="mb-5 line-clamp-2 text-sm leading-6 text-[#4b5563] transition-colors duration-200 group-hover:text-white/85">
        {description}
      </p>

      <div className="space-y-3">
        <div className="flex items-center gap-2 text-sm text-[#4b5563] transition-colors duration-200 group-hover:text-white/85">
          <MessageSquare className="h-4 w-4 text-[#BA0C2F] transition-colors duration-200 group-hover:text-white" />
          <span>{discussions} discussions</span>
        </div>

        <div className="flex items-start gap-2">
          <Users className="mt-0.5 h-4 w-4 text-[#BA0C2F] transition-colors duration-200 group-hover:text-white" />
          <div className="flex flex-wrap gap-2">
            <span className="text-sm text-[#4b5563] transition-colors duration-200 group-hover:text-white/85">
              Professors:
            </span>

            {visibleProfessors.map((professor) => (
              <span
                key={professor}
                className="rounded-full border border-[#BA0C2F]/12 bg-[#fffafb] px-3 py-1 text-xs font-medium text-[#111827] transition-colors duration-200 group-hover:border-white/20 group-hover:bg-white/10 group-hover:text-white"
              >
                {professor}
              </span>
            ))}

            {hasMoreProfessors && (
              <span className="rounded-full border border-[#BA0C2F]/12 bg-[#fffafb] px-3 py-1 text-xs font-medium text-[#111827] transition-colors duration-200 group-hover:border-white/20 group-hover:bg-white/10 group-hover:text-white">
                and more...
              </span>
            )}
          </div>
        </div>
      </div>
    </article>
  )
}