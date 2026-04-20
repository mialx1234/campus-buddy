"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

type CourseResult = {
  code: string;
  title: string;
  department?: string;
  rating?: number;
  discussions?: number;
  professors?: string[];
};

type ProfessorResult = {
  professorName: string;
  department?: string;
  averageRating?: number;
  totalReviewCount?: number;
  coursesTaught?: string[];
};

type MiniCourseTopicResult = {
  _id?: string;
  subject: string;
  createdAt?: string;
};

function SearchPageContent() {
  const searchParams = useSearchParams();
  const query = searchParams.get("query")?.trim() ?? "";

  const [loading, setLoading] = useState(true);
  const [courses, setCourses] = useState<CourseResult[]>([]);
  const [professors, setProfessors] = useState<ProfessorResult[]>([]);
  const [miniCourseTopics, setMiniCourseTopics] = useState<MiniCourseTopicResult[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadSearchResults = async () => {
      setLoading(true);
      setError("");

      try {
        const [coursesRes, professorsRes, miniTopicsRes] = await Promise.all([
          fetch(`/api/courses?search=${encodeURIComponent(query)}`),
          fetch(`/api/professors?search=${encodeURIComponent(query)}`),
          fetch(`/api/minicourses?search=${encodeURIComponent(query)}`),
        ]);

        const coursesData = coursesRes.ok ? await coursesRes.json() : [];
        const professorsData = professorsRes.ok ? await professorsRes.json() : [];
        const miniTopicsData = miniTopicsRes.ok ? await miniTopicsRes.json() : [];

        setCourses(Array.isArray(coursesData) ? coursesData : []);
        setProfessors(Array.isArray(professorsData) ? professorsData : []);
        setMiniCourseTopics(Array.isArray(miniTopicsData) ? miniTopicsData : []);
      } catch {
        setError("Failed to load search results.");
        setCourses([]);
        setProfessors([]);
        setMiniCourseTopics([]);
      } finally {
        setLoading(false);
      }
    };

    void loadSearchResults();
  }, [query]);

  const totalResults = useMemo(
    () => courses.length + professors.length + miniCourseTopics.length,
    [courses.length, professors.length, miniCourseTopics.length]
  );

  return (
    <div className="min-h-screen bg-[#f8fafc]">
      <Navbar />

      <main className="mx-auto max-w-6xl px-6 py-10">
        <h1 className="text-3xl font-bold text-slate-900">Search Results</h1>
        <p className="mt-2 text-slate-600">
          {query ? `Showing results for "${query}"` : "Enter a search term."}
        </p>

        {loading ? (
          <div className="mt-8 rounded-2xl bg-white p-6 shadow-sm">
            Loading search results...
          </div>
        ) : error ? (
          <div className="mt-8 rounded-2xl bg-red-50 p-6 text-red-700">
            {error}
          </div>
        ) : totalResults === 0 ? (
          <div className="mt-8 rounded-2xl bg-white p-6 text-slate-500 shadow-sm">
            No results found.
          </div>
        ) : (
          <div className="mt-8 space-y-8">
            {courses.length > 0 && (
              <section className="rounded-2xl bg-white p-6 shadow-sm">
                <h2 className="text-2xl font-bold text-slate-900">Courses</h2>
                <div className="mt-4 space-y-4">
                  {courses.map((course) => (
                    <Link
                      key={course.code}
                      href={`/courses/${encodeURIComponent(course.code)}`}
                      className="block rounded-xl border border-slate-200 p-4 transition hover:border-[#BA0C2F] hover:bg-slate-50"
                    >
                      <p className="text-lg font-semibold text-slate-900">
                        {course.code} — {course.title}
                      </p>
                      <p className="mt-1 text-sm text-slate-600">
                        {course.department || "Department unavailable"}
                      </p>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {professors.length > 0 && (
              <section className="rounded-2xl bg-white p-6 shadow-sm">
                <h2 className="text-2xl font-bold text-slate-900">Professors</h2>
                <div className="mt-4 space-y-4">
                  {professors.map((professor) => (
                    <Link
                      key={professor.professorName}
                      href={`/professors/${encodeURIComponent(professor.professorName)}`}
                      className="block rounded-xl border border-slate-200 p-4 transition hover:border-[#BA0C2F] hover:bg-slate-50"
                    >
                      <p className="text-lg font-semibold text-slate-900">
                        {professor.professorName}
                      </p>
                      <p className="mt-1 text-sm text-slate-600">
                        {professor.department || "Department unavailable"}
                      </p>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {miniCourseTopics.length > 0 && (
              <section className="rounded-2xl bg-white p-6 shadow-sm">
                <h2 className="text-2xl font-bold text-slate-900">Mini-Course Topics</h2>
                <div className="mt-4 space-y-4">
                  {miniCourseTopics.map((topic) => (
                    <Link
                      key={topic._id ?? topic.subject}
                      href={`/mini-courses?search=${encodeURIComponent(topic.subject)}`}
                      className="block rounded-xl border border-slate-200 p-4 transition hover:border-[#BA0C2F] hover:bg-slate-50"
                    >
                      <p className="text-lg font-semibold text-slate-900">
                        {topic.subject}
                      </p>
                      <p className="mt-1 text-sm text-slate-600">
                        Open mini-courses for this topic
                      </p>
                    </Link>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#f8fafc]" />}>
      <SearchPageContent />
    </Suspense>
  );
}