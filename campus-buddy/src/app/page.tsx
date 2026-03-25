import Image from "next/image";
import Navbar from "../components/Navbar";

export default function Home() {
  return (
    <main className="min-h-screen bg-zinc-50">
      <Navbar />

      <section className="flex flex-col items-center justify-center px-8 py-20 text-center">
        <h1 className="text-5xl font-bold text-zinc-900">CampusBuddy</h1>
        <p className="mt-4 max-w-2xl text-lg text-zinc-600">
          A UGA-centered learning platform where students can explore courses,
          share resources, and learn from each other.
        </p>
      </section>

      <section className="px-8 py-12">
        <h2 className="text-2xl font-semibold text-zinc-900">
          Trending Discussions
        </h2>
      </section>

      <section className="px-8 py-12">
        <h2 className="text-2xl font-semibold text-zinc-900">
          Top-Rated Professors
        </h2>
      </section>

      <section className="px-8 py-12">
        <h2 className="text-2xl font-semibold text-zinc-900">
          Top Resources
        </h2>
      </section>
    </main>
  );
}