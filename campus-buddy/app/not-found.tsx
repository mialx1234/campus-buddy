import Navbar from "./components/Navbar";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#f8fafc]">
      <Navbar />

      <div className="flex items-center justify-center px-6 py-20">
        <div className="text-center">
          <h1 className="text-5xl font-extrabold text-[#BA0C2F]">404</h1>
          <p className="mt-4 text-2xl font-bold text-slate-900">
            Page Not Found
          </p>
          <p className="mt-2 text-slate-600">
            The page you’re looking for doesn’t exist.
          </p>

          <a
            href="/"
            className="mt-6 inline-block rounded-lg bg-[#BA0C2F] px-6 py-3 font-semibold text-white"
          >
            Go Home
          </a>
        </div>
      </div>
    </div>
  );
}