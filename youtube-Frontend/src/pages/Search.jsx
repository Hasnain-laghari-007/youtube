import { CirclePlay, LoaderCircle, Search as SearchIcon } from "lucide-react"
import { Link, useLoaderData, useNavigation, useRevalidator, useSearchParams } from "react-router-dom"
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

const Search = () => {
  const {
    videos = [],
    searchQuery = "",
    loadError = false,
    totalResults = 0,
    page = 1,
    totalPages = 1,
  } = useLoaderData()
  const [searchParams, setSearchParams] = useSearchParams()
  const navigation = useNavigation()
  const revalidator = useRevalidator()

  function changePage(page) {
    const nextParams = new URLSearchParams(searchParams)
    nextParams.set("page", String(page))
    setSearchParams(nextParams)
  }

  return (
    <main className="h-full min-w-0 flex-1 overflow-y-auto bg-[#0f0f0f] text-[#f1f1f1]">
      <div className="mx-auto max-w-300 px-5 pb-12 pt-6 sm:px-8 lg:px-10">
        {searchQuery ? (
          <p className="mb-6 text-sm text-[#aaa]" aria-live="polite">
            {totalResults === 1 ? "1 result" : `${totalResults} results`} for{" "}
            <span className="font-medium text-[#f1f1f1]">“{searchQuery}”</span>
          </p>
        ) : (
          <h1 className="mb-6 text-xl font-semibold">Search videos</h1>
        )}

        {navigation.state === "loading" && navigation.location?.pathname === "/results" ? (
          <div className="flex min-h-64 flex-col items-center justify-center text-center">
            <LoaderCircle size={32} className="animate-spin text-[#aaa]" aria-hidden="true" />
            <p className="mt-4 text-sm text-[#aaa]">Searching videos…</p>
          </div>
        ) : loadError ? (
          <div className="flex min-h-64 flex-col items-center justify-center rounded-2xl bg-[#181818] px-6 text-center">
            <SearchIcon size={34} className="text-[#aaa]" aria-hidden="true" />
            <h2 className="mt-4 text-lg font-medium">Search couldn’t load</h2>
            <p className="mt-2 max-w-sm text-sm text-[#aaa]">
              Check your connection and try searching again.
            </p>
            <button
              type="button"
              onClick={() => revalidator.revalidate()}
              disabled={revalidator.state === "loading"}
              className="mt-5 rounded-full bg-[#f1f1f1] px-5 py-2 text-sm font-medium text-[#0f0f0f] hover:bg-white focus-visible:outline focus-visible:outline-offset-2 focus-visible:outline-white disabled:opacity-60"
            >
              {revalidator.state === "loading" ? "Loading…" : "Try again"}
            </button>
          </div>
        ) : !searchQuery ? (
          <div className="flex min-h-72 flex-col items-center justify-center px-6 text-center">
            <SearchIcon size={48} strokeWidth={1.4} className="text-[#aaa]" aria-hidden="true" />
            <h2 className="mt-5 text-xl font-medium">Search for a video</h2>
            <p className="mt-2 max-w-md text-sm leading-6 text-[#aaa]">
              Enter a title, description, or channel name in the search bar above.
            </p>
          </div>
        ) : videos.length === 0 ? (
          <div className="flex min-h-72 flex-col items-center justify-center px-6 text-center">
            <CirclePlay size={48} strokeWidth={1.4} className="text-[#aaa]" aria-hidden="true" />
            <h2 className="mt-5 text-xl font-medium">No results found</h2>
            <p className="mt-2 max-w-md text-sm leading-6 text-[#aaa]">
              No videos matched “{searchQuery}”. Check the spelling or try different keywords.
            </p>
            <Link
              to="/"
              className="mt-5 rounded-full bg-[#272727] px-5 py-2 text-sm font-medium hover:bg-[#3f3f3f] focus-visible:outline focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              Browse videos
            </Link>
          </div>
        ) : (
          <>
            <section aria-label={`Search results for ${searchQuery}`} className="space-y-5">
              {videos.map((video) => {
                const duration = formatDuration(video.duration)
                const username = Array.isArray(video.username) ? video.username[0] : video.username
                const avatar = Array.isArray(video.avatar) ? video.avatar[0] : video.avatar

                return (
                  <article key={video._id} className="flex min-w-0 gap-3 sm:gap-5">
                    <Link
                      to={`/watch/${video._id}`}
                      aria-label={`Watch ${video.title || "video"}`}
                      className="group relative aspect-video w-[44%] max-w-90 shrink-0 overflow-hidden rounded-xl bg-[#272727] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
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
                      <p className="mt-1 text-xs text-[#aaa] sm:text-sm">
                        {formatViews(video.views)} views
                        {video.createdAt ? ` · ${timeAgo(video.createdAt)}` : ""}
                      </p>

                      {username && (
                        <Link
                          to={`/user/${username}`}
                          className="mt-3 flex w-fit items-center gap-2 text-xs text-[#aaa] hover:text-[#f1f1f1] sm:text-sm"
                        >
                          {avatar ? (
                            <img src={avatar} alt="" className="h-6 w-6 rounded-full object-cover" />
                          ) : (
                            <span className="h-6 w-6 rounded-full bg-[#3f3f3f]" aria-hidden="true" />
                          )}
                          <span>{username}</span>
                        </Link>
                      )}

                      {video.description && (
                        <p className="mt-2 hidden line-clamp-2 text-xs leading-5 text-[#aaa] sm:block">
                          {video.description}
                        </p>
                      )}
                    </div>
                  </article>
                )
              })}
            </section>

            {totalPages > 1 && (
              <nav aria-label="Search result pages" className="mt-8 flex justify-center gap-3">
                <button
                  type="button"
                  onClick={() => changePage(page - 1)}
                  disabled={page <= 1}
                  className="rounded-full bg-[#272727] px-5 py-2 text-sm font-medium hover:bg-[#3f3f3f] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Previous
                </button>
                <button
                  type="button"
                  onClick={() => changePage(page + 1)}
                  disabled={page >= totalPages}
                  className="rounded-full bg-[#272727] px-5 py-2 text-sm font-medium hover:bg-[#3f3f3f] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Next
                </button>
              </nav>
            )}
          </>
        )}
      </div>
    </main>
  )
}

export default Search
