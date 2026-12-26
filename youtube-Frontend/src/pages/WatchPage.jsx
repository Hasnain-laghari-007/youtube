import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { useLoaderData, Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuthStore } from '../store/useAuthStore.js'
import toast from 'react-hot-toast'
import { api } from '../api/axios.js'
import { ThumbsUp, SendHorizontal } from "lucide-react"
import { timeAgo } from '../utils/DateViewFormat.js'
import NotFound from './NotFound.jsx'
import SuggestedVideoSkeletion from '../components/common/SuggestedVideoSkeletion.jsx'

const WatchPage = () => {
  const { video, notFound } = useLoaderData()
  return <WatchVideo key={video?._id} video={video} notFound={notFound} />
}

const WatchVideo = ({ video, notFound }) => {
  const location = useLocation()
  const navigate = useNavigate()

  const [liked, setLiked] = useState(video?.liked || false) // liked or not liked state
  const [likes, setLikes] = useState(video?.likes || 0) // Total likes
  const [likeProcess, setLikeProcess] = useState(false) // Like process

  const [subscribed, setSubscribed] = useState(video?.channelSubscribed || false) // subscribed or not subscribed state
  const [subscribers, setSubscribers] = useState(video?.owner?.subscribers || 0) // Total Subscribers
  const [subsProcess, setSubProcess] = useState(false) // Subscribe Process

  const [commentInput, setCommentInput] = useState("") // Comment local state
  const [commentProcess, setCommentProcess] = useState(false)
  const [videoComments, setVideoComments] = useState([])
  const [commentTotal, setCommentTotal] = useState(null)
  const [commentCursor, setCommentCursor] = useState(undefined)
  const [commentsLoading, setCommentsLoading] = useState(false)
  const [commentsFailed, setCommentsFailed] = useState(false)
  const commentsEndRef = useRef(null)
  const commentsRequestRef = useRef(false)

  const [suggestedVideos, setSuggestedVideos] = useState([])
  const [suggestedVideosLoading, setSuggestedVideosLoading] = useState(false)
  const suggestedVideosRequestRef = useRef(false)
  const [suggestedVideosPage, setSuggestedVideosPage] = useState(0)
  const [totalPages, setTotalPages] = useState(null)


  let user = useAuthStore(s => s.user)
  let isAuthLoading = useAuthStore(s => s.isAuthLoading)

  async function handleLike() {
    if (isAuthLoading) return
    if (user === null) {
      navigate(`/login?redirect=${encodeURIComponent(location.pathname + location.search)}`)
      return
    }

    const prevLikeState = liked
    setLiked(!prevLikeState)
    const prevLikes = likes
    if (liked === true) {
      setLikes(prevLikes - 1)
    }
    else {
      setLikes(prevLikes + 1)
    }
    setLikeProcess(true)
    try {
      await api.post(`/likes/toggle/v/${video?._id}`)
    } catch (error) {
      toast.error(error.response?.data?.message || "SomeThing went wrong", { id: "like error PopUp" })
      setLiked(prevLikeState)
      setLikes(prevLikes)
    }
    finally {
      setLikeProcess(false)
    }
  }

  async function handleClick() {
    if (isAuthLoading) return
    if (user === null) {
      navigate(`/login?redirect=${encodeURIComponent(location.pathname + location.search)}`)
      return
    }
    const prev = subscribed
    const prevSubscribers = subscribers
    if (prev === false) {
      setSubscribers(prevSubscribers + 1)
    }
    else setSubscribers(prevSubscribers - 1)
    setSubscribed(!prev)
    setSubProcess(true)
    try {
      let res = await api.post(`/subscription/toggle/v/${video?.owner?._id}`)
      toast.success(res.data?.message)
    } catch (error) {
      toast.error(error.response?.data?.message || "Something went wrong", { id: "subscription-error" })
      setSubscribed(prev)
      setSubscribers(prevSubscribers)
    }
    finally {
      setSubProcess(false)
    }
  }

  async function handleComment() {
    if (isAuthLoading) return
    if (!user) {
      navigate(`/login?redirect=${encodeURIComponent(location.pathname + location.search)}`)
      return
    }
    if (commentInput === "") return

    setCommentProcess(true)

    try {
      let res = await api.post(`/comments/comment`,
        {
          comment: {
            content: commentInput,
            videoId: video?._id
          }
        })

      const comment = { ...res.data.data, user: { _id: user?._id, username: user?.username, avatar: user?.avatar } }
      setVideoComments(prev => [comment, ...prev.filter(item => item._id !== comment._id)])
      setCommentTotal(total => total === null ? null : total + 1)
      setCommentInput("")
    } catch (error) {

      toast.error(error.response?.data?.message || "Something went wrong")

    }

    finally {
      setCommentProcess(false)
    }

  }

  const loadInitialSuggestions = useEffectEvent(() => { void load_Suggested_Videos() })

  useEffect(() => {
    loadInitialSuggestions()
  }, [])

  const scrollContainerRef = useOutletContext()

  async function loadComments() {
    if (!video?._id || commentCursor === null || commentsRequestRef.current) return

    commentsRequestRef.current = true
    setCommentsLoading(true)
    setCommentsFailed(false)
    try {
      const response = await api.get(`/comments/video/${video._id}`, {
        params: { before: commentCursor },
      })
      const { comments, total, nextCursor } = response.data.data
      setVideoComments(prev => {
        const existingIds = new Set(prev.map(comment => comment._id))
        return [...prev, ...comments.filter(comment => !existingIds.has(comment._id))]
      })
      if (total !== null) setCommentTotal(total)
      setCommentCursor(nextCursor)
    } catch {
      setCommentsFailed(true)
    } finally {
      commentsRequestRef.current = false
      setCommentsLoading(false)
    }
  }

  const onCommentsVisible = useEffectEvent(() => { void loadComments() })

  useEffect(() => {
    const end = commentsEndRef.current
    const container = scrollContainerRef?.current
    if (!end || !container || commentCursor === null || commentsFailed) return

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) onCommentsVisible()
    }, { root: container, rootMargin: '0px 0px 240px 0px' })
    observer.observe(end)
    return () => observer.disconnect()
  }, [scrollContainerRef, commentCursor, commentsFailed])

  useEffect(() => {
    const container = scrollContainerRef?.current
    if (!container || notFound) return

    const onScroll = (event) => handleScroll(event)
    container.addEventListener('scroll', onScroll, { passive: true })
    return () => container.removeEventListener('scroll', onScroll)
  }, [scrollContainerRef, notFound])

  async function load_Suggested_Videos() {
    if ((totalPages !== null && suggestedVideosPage >= totalPages) || suggestedVideosRequestRef.current) return

    suggestedVideosRequestRef.current = true
    setSuggestedVideosLoading(true)
    try {
      let res = await api.get("/videos/videoPage", { params: { page: suggestedVideosPage + 1, limit: 10 } })
      const { docs, page: loadedPage, totalPages } = res.data?.data
      setSuggestedVideos(prev => {
        const videosById = new Map([...prev, ...docs].map(video => [video._id, video]))
        return [...videosById.values()]
      })
      setSuggestedVideosPage(loadedPage)
      setTotalPages(totalPages)
    } catch (error) {
      toast.error(error.response?.data?.message || "Some went wrong while fetching suggested videos")
    }
    finally {
      suggestedVideosRequestRef.current = false
      setSuggestedVideosLoading(false)
    }
  }

  const handleScroll = useEffectEvent((event) => {
    const {scrollTop , scrollHeight , clientHeight} = event.currentTarget
    const distanceFromBottom = scrollHeight - scrollTop - clientHeight
    if(distanceFromBottom <= 400) {
      load_Suggested_Videos()
    }
  })

  if (notFound === true) {
    return <NotFound />
  }



  return (
    <div className="min-h-screen bg-[#0f0f0f] text-[#f1f1f1]">
      <div className="mx-auto flex max-w-[1750px] flex-col gap-4 px-4 pb-6 pt-5 lg:flex-row lg:px-6">
        {/* ---------- Left: player + info + comments ---------- */}
        <div className="min-w-0 flex-1">
          {/* Player (16:9) */}
          <div className="aspect-video w-full overflow-hidden rounded-xl bg-black">
            <video
              src={video?.videoFile}
              poster={video?.thumbnail}
              controls
              autoPlay
              className="h-full w-full"
            />
          </div>

          {/* Title */}
          <h1 className="mt-3 text-xl font-semibold leading-7">
            {video?.title}
          </h1>

          {/* Channel row + actions */}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <img
                src={video?.owner?.avatar || 'https://via.placeholder.com/40'}
                alt=""
                className="h-10 w-10 rounded-full object-cover"
              />
              <div className="leading-tight">
                <Link to={`/user/${video?.owner?.username}`} className="text-base font-medium">
                  {video?.owner?.username || 'Channel name'}
                </Link>
                <p className="text-xs text-[#aaaaaa]">
                  {subscribers} subscribers
                </p>
              </div>
              {/* Subscribe button */}
              <button
                type="button"
                disabled={subsProcess || isAuthLoading}
                onClick={handleClick}
                className={`ml-3 inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium transition-colors duration-150 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 ${subscribed
                  ? "bg-[#272727] text-[#f1f1f1] hover:bg-[#3f3f3f]"
                  : "bg-[#f1f1f1] text-[#0f0f0f] hover:bg-[#d9d9d9]"
                  }`}
              >
                {subscribed ? "Subscribed" : "Subscribe"}
              </button>
            </div>

            <div className="flex items-center gap-2">
              {/* Like / Dislike pill */}
              <div className="flex overflow-hidden rounded-full bg-[#272727]">
                <button
                  disabled={likeProcess}
                  onClick={handleLike}
                  className="flex items-center gap-2 px-4 py-2 text-sm font-medium cursor-pointer hover:bg-[#3f3f3f]">
                  {liked ? (
                    <ThumbsUp className="w-5 h-5 text-white fill-white" />
                  ) : (
                    <ThumbsUp className="w-5 h-5 text-gray-400" />
                  )}
                  {
                    likes
                  }
                </button>
                <span className="my-2 w-px bg-[#3f3f3f]" />
              </div>
              <button className="rounded-full bg-[#272727] px-4 py-2 text-sm font-medium hover:bg-[#3f3f3f]">
                Share
              </button>
              <button className="rounded-full bg-[#272727] px-4 py-2 text-sm font-medium hover:bg-[#3f3f3f]">
                Save
              </button>
            </div>
          </div>

          {/* Description box */}
          <div className="mt-4 cursor-pointer rounded-xl bg-[#272727] p-3 text-sm hover:bg-[#3f3f3f]">
            <p className="font-medium">
              {video?.views ?? 0} views
              <span className="ml-2">
                {video?.createdAt &&
                  new Date(video.createdAt).toLocaleDateString()}
              </span>
            </p>
            <p className="mt-1 line-clamp-3 whitespace-pre-line">
              {video?.description}
            </p>
          </div>

          {/* Comments */}
          <section className="mt-8">
            <h2 className="text-xl font-semibold leading-7 tracking-tight">
              {commentTotal === null ? 'Comments' : `${commentTotal} Comments`}
            </h2>

            <div className="relative mt-7 flex items-start gap-4">
              <img src={user?.avatar || ""} className="h-10 w-10 shrink-0 rounded-full bg-[#272727] object-cover" />
              <input
                type="text"
                value={commentInput}
                onChange={(e) => setCommentInput(e.target.value)}
                placeholder="Add a comment..."
                className="w-full border-b border-[#3f3f3f] bg-transparent pb-2.5 pr-12 text-sm leading-5 text-[#f1f1f1] outline-none placeholder:text-[#aaaaaa] transition-colors focus:border-white"
              />
              <button
                disabled={commentProcess}
                className="absolute bottom-1 right-0 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-[#aaaaaa] transition-colors hover:bg-[#272727] hover:text-white focus-visible:outline focus-visible:outline-offset-2 focus-visible:outline-white disabled:cursor-not-allowed disabled:opacity-50"
                onClick={handleComment}
                type="button">
                <SendHorizontal size={19} />
              </button>
            </div>

            <div className="mt-8 space-y-7">
              {videoComments.map((c) => (
                <div key={c._id} className="flex items-start gap-4">
                  <img src={c.user?.avatar} className="h-10 w-10 shrink-0 rounded-full bg-[#272727] object-cover" />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                      <Link to={`/user/${c.user?.username}`} className="cursor-pointer text-sm font-medium leading-5 text-[#f1f1f1] hover:text-white">{c.user?.username}</Link>
                      <span className="text-xs leading-5 text-[#aaaaaa]">
                        {c.createdAt ? timeAgo(c.createdAt) : "Just now"}
                      </span>
                    </div>
                    <p className="mt-1 wrap-break-word whitespace-pre-wrap text-sm leading-6 text-[#f1f1f1]">{c.content}</p>
                  </div>
                </div>
              ))}
            </div>
            {commentsLoading && <p role="status" className="mt-6 text-sm text-[#aaaaaa]">Loading comments…</p>}
            {commentsFailed && (
              <button type="button" onClick={loadComments} className="mt-6 rounded-full border border-[#3f3f3f] px-4 py-2 text-sm hover:bg-[#272727]">
                Retry loading comments
              </button>
            )}
            {commentCursor !== null && <div ref={commentsEndRef} className="h-px" aria-hidden="true" />}
          </section>
        </div>

        {/* ---------- Right: suggested videos ---------- */}
        <aside className="w-full shrink-0 lg:w-97.5 lg:ml-1 mt-6 lg:-mt-2">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-1 lg:gap-2.5">
            {suggestedVideos.map((video) => (
              <Link to={`/watch/${video?._id}`} key={video?._id} className="flex min-w-0 flex-col items-start gap-2 lg:flex-row">
                <img src={video?.thumbnail} className="aspect-video w-full shrink-0 rounded-lg bg-[#272727] object-cover lg:w-1/2" />
                <div className="min-w-0 w-full lg:flex-1">
                  <p className="line-clamp-2 wrap-break-word text-sm font-semibold leading-5">
                    {video?.title}
                  </p>
                  <p className="mt-1 truncate text-xs leading-4.5 text-[#aaaaaa]">{video?.username}</p>
                  <p className="text-xs leading-4.5 text-[#aaaaaa]">{video.views}</p>
                </div>
              </Link>
            ))}
            {
              suggestedVideosLoading && Array.from({ length: 4 }).map((_, index) => (
                <SuggestedVideoSkeletion key={index} />
              ))
            }
          </div>
        </aside>
      </div>
    </div>
  )
}

export default WatchPage
