import { useState } from "react"
import VideoCard from "../components/common/VideoCard.jsx"
import VideoCardSkeletion from "../components/common/VideoCardSkeletion.jsx"
import { useLoaderData, Link } from "react-router-dom"
import { api } from "../api/axios.js"

const Home = () => {
  const { videos: initialVideos, page, totalPages } = useLoaderData()
  const [videos, setVideos] = useState(initialVideos)
  const [currentPage, setCurrentPage] = useState(page)
  const [isLoadingMore, setIsLoadingMore] = useState(false)

  let hasMoreVideos = currentPage < totalPages

  async function loadMore() {
    if (!hasMoreVideos || isLoadingMore) return

    setIsLoadingMore(true)

    try {
      let res = await api.get("/videos/videoPage", { params: { page: currentPage + 1, limit: 6 } })
      const { docs, page: loadedPage } = res.data.data
      setVideos(prevVideos => [...prevVideos, ...docs])
      setCurrentPage(loadedPage)

    } catch (error) {
      console.log('Error occur while fetching next page of videos!', error.response?.data?.message)
    }
    finally {
      setIsLoadingMore(false)
    }
  }

  function handleScroll(event){
    const {scrollTop , scrollHeight , clientHeight} = event.currentTarget
    const distanceFromBottom = scrollHeight - scrollTop - clientHeight
    if(distanceFromBottom <= 400) {
      loadMore()
    }
  }

  return (
    <div onScroll={handleScroll} className="h-full w-full overflow-x-hidden overflow-y-auto  py-10 sm:px-10  grid grid-cols-[repeat(auto-fill,minmax(300px,1fr))] gap-x-4 gap-y-10 content-start">
      {
        videos.map((video) => (
          <Link key={video._id} to={`/watch/${video._id}`}>
            <VideoCard video={video} />
          </Link>
        ))
      }
      {
        isLoadingMore && Array.from({length  :3}).map((_,index) => (
          <VideoCardSkeletion key={`skeleton-${index}`}/>
        ))
      }
    </div>
  )
}

export default Home