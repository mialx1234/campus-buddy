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
  return (
    <article
      onClick={onClick}
      className={cn(
        "overflow-hidden transition-all hover:shadow-md cursor-pointer border border-border rounded-lg",
        isHighlighted && "border-l-4 border-l-uga-gold"
      )}
    >
      <div className="p-5">
        {/* Header */}
        <div className="mb-3 flex items-start justify-between">
          <div>
            <h3 className="text-lg font-bold text-foreground">{courseCode}</h3>
            <p className="text-sm text-muted-foreground">{courseName}</p>
          </div>
          <div className="flex items-center gap-1 rounded-md bg-secondary px-2 py-1">
            <Star className="h-3.5 w-3.5 fill-uga-gold text-uga-gold" />
            <span className="text-sm font-medium text-foreground">{rating}</span>
          </div>
        </div>

        {/* Description */}
        <p className="mb-4 text-sm text-muted-foreground line-clamp-2">{description}</p>

        {/* Footer */}
        <div className="space-y-3">
          {/* Discussions */}
          <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <MessageSquare className="h-4 w-4" />
            <span>{discussions} discussions</span>
          </div>

          {/* Professors */}
          <div className="flex items-start gap-1.5">
            <Users className="h-4 w-4 text-muted-foreground mt-0.5" />
            <div className="flex flex-wrap gap-1.5">
              <span className="text-sm text-muted-foreground">Professors:</span>
              {professors.map((professor) => (
                <span
                  key={professor}
                  className="rounded-md bg-secondary px-2 py-0.5 text-xs font-normal"
                >
                  {professor}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </article>
  )
}
