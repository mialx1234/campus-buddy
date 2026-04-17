import { Suspense } from "react";
import CoursesPageClient from "./CoursesPageClient";
import Footer from "../components/Footer";

export default function CoursesPage() {
  return (
    <>
      <Suspense
        fallback={
          <main className="container mx-auto px-4 py-8">
            <p className="text-center text-sm text-slate-500">
              Loading courses...
            </p>
          </main>
        }
      >
        <CoursesPageClient />
      </Suspense>

      <Footer />
    </>
  );
}