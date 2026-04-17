import Link from "next/link";

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-gray-200 bg-[#f8f8f8]">
      <div className="mx-auto max-w-7xl px-10 py-12">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div>
            <h3 className="mb-4 text-lg font-bold text-[#0f172a]">
              CampusBuddy
            </h3>
            <p className="max-w-xs text-sm leading-6 text-[#475569]">
              Community-driven learning platform for University of Georgia
              students.
            </p>
          </div>

          <div>
            <h4 className="mb-4 text-lg font-bold text-[#0f172a]">
              Resources
            </h4>
            <div className="space-y-2 text-sm text-[#475569]">
              <Link href="/courses" className="block hover:text-[#ba1a30]">
                Course Directory
              </Link>
              <Link href="/mini-courses" className="block hover:text-[#ba1a30]">
                Mini-Courses
              </Link>
            </div>
          </div>

          <div>
            <h4 className="mb-4 text-lg font-bold text-[#0f172a]">
              Community
            </h4>
            <div className="space-y-2 text-sm text-[#475569]">
              <a
                href="https://www.uga.edu/"
                target="_blank"
                rel="noopener noreferrer"
                className="block hover:text-[#ba1a30]"
              >
                UGA
              </a>
              <a
                href="https://computing.uga.edu/"
                target="_blank"
                rel="noopener noreferrer"
                className="block hover:text-[#ba1a30]"
              >
                UGA School of Computing
              </a>
              <a
                href="https://franklin.uga.edu/"
                target="_blank"
                rel="noopener noreferrer"
                className="block hover:text-[#ba1a30]"
              >
                UGA Franklin
              </a>
            </div>
          </div>

          <div>
            <h4 className="mb-4 text-lg font-bold text-[#0f172a]">
              Connect
            </h4>
            <div className="space-y-2 text-sm text-[#475569]">
              <Link href="/about" className="block hover:text-[#ba1a30]">
                About
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-10 border-t border-gray-200 pt-8 text-center text-sm text-[#475569]">
          © 2026 CampusBuddy. Built by students, for students.
        </div>
      </div>
    </footer>
  );
}