import Link from "next/link";

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-white/10 bg-[#111111]">
      <div className="mx-auto max-w-6xl px-6 py-8 sm:px-8">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-4">
          <div>
            <h3 className="mb-2 text-base font-bold text-white">CampusBuddy</h3>
            <p className="max-w-xs text-sm leading-6 text-white/70">
              Community-driven learning platform for University of Georgia students.
            </p>
          </div>

          <div>
            <h4 className="mb-2 text-base font-bold text-white">Resources</h4>
            <div className="space-y-1.5 text-sm text-white/70">
              <Link href="/courses" className="block transition hover:text-[#BA0C2F]">
                Course Directory
              </Link>
              <Link href="/mini-courses" className="block transition hover:text-[#BA0C2F]">
                Mini-Courses
              </Link>
            </div>
          </div>

          <div>
            <h4 className="mb-2 text-base font-bold text-white">Community</h4>
            <div className="space-y-1.5 text-sm text-white/70">
              <a
                href="https://www.uga.edu/"
                target="_blank"
                rel="noopener noreferrer"
                className="block transition hover:text-[#BA0C2F]"
              >
                UGA
              </a>
              <a
                href="https://computing.uga.edu/"
                target="_blank"
                rel="noopener noreferrer"
                className="block transition hover:text-[#BA0C2F]"
              >
                School of Computing
              </a>
              <a
                href="https://franklin.uga.edu/"
                target="_blank"
                rel="noopener noreferrer"
                className="block transition hover:text-[#BA0C2F]"
              >
                Franklin
              </a>
            </div>
          </div>

          <div>
            <h4 className="mb-2 text-base font-bold text-white">Connect</h4>
            <div className="space-y-1.5 text-sm text-white/70">
              <Link href="/about" className="block transition hover:text-[#BA0C2F]">
                About
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-6 border-t border-white/10 pt-5 text-center text-sm text-white/60">
          © 2026 CampusBuddy. Built by students, for students.
        </div>
      </div>
    </footer>
  );
}