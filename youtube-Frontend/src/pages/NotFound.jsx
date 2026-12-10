import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-zinc-950 px-6 text-zinc-100">
      {/* Subtle ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-indigo-500/15 blur-3xl"
      />

      <div className="relative z-10 max-w-md text-center">

        <h1 className="mt-4 bg-linear-to-b from-white to-zinc-500 bg-clip-text text-7xl font-bold tracking-tight text-transparent sm:text-8xl">
          404
        </h1>

        <p className="mt-3 text-lg font-medium text-zinc-200">
          Video not found
        </p>

        <Link
          to="/"
          className="mt-8 inline-flex items-center gap-2 rounded-xl border border-zinc-700/80 bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white shadow-lg shadow-black/40 transition hover:border-zinc-500 hover:bg-zinc-800 active:scale-[0.98]"
        >
          <svg
            className="h-4 w-4 text-zinc-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M10 19l-7-7m0 0l7-7m-7 7h18"
            />
          </svg>
          Go Home
        </Link>
      </div>
    </main>
  );
}