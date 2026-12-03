import { useMemo, useState } from "react"
import { Link, useLoaderData, useRevalidator } from "react-router-dom"
import { CirclePlay, History as HistoryIcon, Search, X } from "lucide-react"
import { formatViews, timeAgo } from "../utils/DateViewFormat.js"

function formatDuration(duration) {
  if (!Number.isFinite(duration) || duration <= 0) return null

  const totalSeconds = Math.floor(duration)
  const seconds = String(totalSeconds % 60).padStart(2, "0")
  const minutes = Math.floor(totalSeconds / 60) % 60
  const hours = Math.floor(totalSeconds / 3600)

  return hours > 0
    ? `${hours}:${String(minutes).padStart(2, "0")}:${seconds}`
    : `${minutes}:${seconds}`
}

const History = () => {
  const { history = [], loadError = false } = useLoaderData()
  const [search, setSearch] = useState("")
  const revalidator = useRevalidator()
  const normalizedSearch = search.trim().toLocaleLowerCase()

  const filteredHistory = useMemo(() => {
    if (!normalizedSearch) return history

    return history.filter((video) =>
      [video.title, video.description, video.channel, video.owner?.username]
        .filter(Boolean)
        .some((value) => value.toLocaleLowerCase().includes(normalizedSearch)),
    )
  }, [history, normalizedSearch])

  return (
    <main className="h-full min-w-0 flex-1 overflow-y-auto bg-[#0f0f0f] text-[#f1f1f1]">
      <div className="mx-auto grid max-w-[1500px] grid-cols-1 gap-10 px-5 pb-12 pt-7 sm:px-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-16 lg:px-10">
        <section aria-labelledby="history-heading" className="min-w-0">
          <div className="mb-7 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h1 id="history-heading" className="text-3xl font-semibold tracking-tight">
                History
              </h1>
              <p className="mt-2 text-sm text-[#aaa]">
                {history.length === 1 ? "1 video" : `${history.length} videos`}
              </p>
            </div>
          </div>

          {loadError ? (
            <div className="flex min-h-64 flex-col items-center justify-center rounded-2xl bg-[#181818] px-6 text-center">
              <HistoryIcon size={34} className="text-[#aaa]" aria-hidden="true" />
              <h2 className="mt-4 text-lg font-medium">History couldn’t load</h2>
              <p className="mt-2 max-w-sm text-sm text-[#aaa]">
                Check your connection and try loading your watch history again.
              </p>
              <button
                type="button"
                onClick={() => revalidator.revalidate()}
                disabled={revalidator.state === "loading"}
                className="mt-5 rounded-full bg-[#f1f1f1] px-5 py-2 text-sm font-medium text-[#0f0f0f] hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:opacity-60"
              >
                {revalidator.state === "loading" ? "Loading…" : "Try again"}
              </button>
            </div>
          ) : history.length === 0 ? (
            <div className="flex min-h-72 flex-col items-center justify-center px-6 text-center">
              <CirclePlay size={48} strokeWidth={1.4} className="text-[#aaa]" aria-hidden="true" />
              <h2 className="mt-5 text-xl font-medium">Your watch history is empty</h2>
              <p className="mt-2 max-w-md text-sm leading-6 text-[#aaa]">
                Videos you watch while signed in will show up here.
              </p>
              <Link
                to="/"
                className="mt-5 rounded-full bg-[#f1f1f1] px-5 py-2 text-sm font-medium text-[#0f0f0f] hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                Browse videos
              </Link>
            </div>
          ) : filteredHistory.length === 0 ? (
            <div className="flex min-h-56 flex-col items-center justify-center rounded-2xl bg-[#181818] px-6 text-center">
              <Search size={30} className="text-[#aaa]" aria-hidden="true" />
              <h2 className="mt-4 text-lg font-medium">No matching videos</h2>
              <p className="mt-2 text-sm text-[#aaa]">Try a different search.</p>
              <button
                type="button"
                onClick={() => setSearch("")}
                className="mt-4 rounded-full bg-[#272727] px-4 py-2 text-sm font-medium hover:bg-[#3f3f3f] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                Clear search
              </button>
            </div>
          ) : (
            <div className="space-y-5">
              {filteredHistory.map((video) => {
                const duration = formatDuration(video.duration)
                const channel = video.channel || video.owner?.username || "Unknown channel"

                return (
                  <article key={video._id} className="flex min-w-0 gap-3 sm:gap-5">
                    <Link
                      to={`/watch/${video._id}`}
                      aria-label={`Watch ${video.title || "video"}`}
                      className="group relative aspect-video w-[42%] max-w-64 shrink-0 overflow-hidden rounded-xl bg-[#272727] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    >
                      {video.thumbnail ? (
                        <img
                          src={video.thumbnail}
                          alt=""
                          className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.03] motion-reduce:transition-none"
                        />
                      ) : (
                        <span className="flex h-full items-center justify-center text-xs text-[#aaa]">
                          Thumbnail unavailable
                        </span>
                      )}
                      {duration && (
                        <span className="absolute bottom-1.5 right-1.5 rounded bg-black/85 px-1.5 py-0.5 text-xs font-medium">
                          {duration}
                        </span>
                      )}
                    </Link>

                    <div className="min-w-0 flex-1">
                      <Link
                        to={`/watch/${video._id}`}
                        className="line-clamp-2 text-sm font-medium leading-5 hover:text-white sm:text-base sm:leading-6"
                      >
                        {video.title || "Untitled video"}
                      </Link>
                      <p className="mt-1 truncate text-xs text-[#aaa] sm:text-sm">{channel}</p>
                      <p className="mt-1 text-xs text-[#aaa]">
                        {formatViews(video.views)} views
                        {video.createdAt ? ` · Uploaded ${timeAgo(video.createdAt)}` : ""}
                      </p>
                      {video.description && (
                        <p className="mt-2 hidden line-clamp-2 text-xs leading-5 text-[#aaa] sm:block">
                          {video.description}
                        </p>
                      )}
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </section>

        <aside className="h-fit lg:sticky lg:top-7">
          <h2 className="text-xl font-semibold">History controls</h2>
          <label htmlFor="history-search" className="mt-6 block text-sm font-medium">
            Search watch history
          </label>
          <div className="mt-3 flex h-11 items-center gap-2 border-b border-[#717171] focus-within:border-white">
            <Search size={19} className="shrink-0 text-[#aaa]" aria-hidden="true" />
            <input
              id="history-search"
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search videos"
              className="h-full min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-[#aaa]"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Clear search"
                className="rounded-full p-1.5 text-[#aaa] hover:bg-[#272727] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
              >
                <X size={18} />
              </button>
            )}
          </div>
          <p className="mt-5 text-sm leading-6 text-[#aaa]">
            Search titles, descriptions, and channels in your watch history.
          </p>
        </aside>
      </div>
    </main>
  )
}

export default History
