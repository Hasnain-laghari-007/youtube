import { Menu, Search, Mic, Plus, Bell, ArrowLeft } from 'lucide-react'
import youtubeHome from "../../assets/youtube-logo-icon.jpg"
import { useContext, useState } from 'react'
import { sideBarContext } from '../../context/SideBarContext.jsx'
import { useAuthStore } from "../../store/useAuthStore.js"
import { Link, useNavigate, useLocation } from 'react-router-dom'

const Navbar = ({ showMenu = true }) => {
  const { setIsOpen } = useContext(sideBarContext)
  const navigate = useNavigate()
  const location = useLocation()
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false)
  const queryFromLocation = new URLSearchParams(location.search).get("search_query") ?? ""
  const [searchDraft, setSearchDraft] = useState(() => ({
    locationSearch: location.search,
    value: queryFromLocation,
  }))
  const searchQuery = searchDraft.locationSearch === location.search
    ? searchDraft.value
    : queryFromLocation
  const user = useAuthStore(s => s.user)
  const isAuthLoading = useAuthStore(s => s.isAuthLoading)

  function handleSearchSubmit(event) {
    event.preventDefault()
    const query = searchQuery.trim()
    if(query === "") return
    navigate(query ? `/results?search_query=${encodeURIComponent(query)}` : "/results")
    setSearchDraft({ locationSearch: location.search, value: query })
    setIsMobileSearchOpen(false)
  }

  function handleSearchChange(value) {
    setSearchDraft({ locationSearch: location.search, value })
  }

  function handleClick() {
    if (isAuthLoading) return
    if (user === null) {
      navigate(`/login?redirect=${encodeURIComponent(location.pathname + location.search)}`)
      return
    }
    navigate("/upload-video")
  }

  return (
    <div className="Navbar relative flex h-14 w-full items-center justify-between px-2 sm:px-4 lg:px-6">
      {isMobileSearchOpen ? (
        <div className="flex w-full items-center gap-2 sm:hidden">
          <button
            type="button"
            aria-label="Close search"
            onClick={() => setIsMobileSearchOpen(false)}
            className="shrink-0 rounded-full p-2 transition-colors hover:bg-[#3F3F3F]"
          >
            <ArrowLeft size={22} />
          </button>
          <form onSubmit={handleSearchSubmit} className="flex h-10 min-w-0 flex-1 items-center overflow-hidden rounded-full border border-[#484646d0] bg-[#121212]">
            <input
              autoFocus
              value={searchQuery}
              onChange={event => handleSearchChange(event.target.value)}
              className="h-full min-w-0 flex-1 bg-transparent px-4 text-base text-white outline-none placeholder:text-[#888]"
              type="text"
              aria-label="Search"
              placeholder="Search"
            />
            <button
              type="submit"
              aria-label="Search"
              className="flex h-full shrink-0 items-center bg-[#222222] px-4"
            >
              <Search size={20} />
            </button>
          </form>
        </div>
      ) : (
        <>
          <div className="leftPart flex shrink-0 items-center gap-1 sm:gap-3">
            {showMenu && <button
              type="button"
              aria-label="Toggle menu"
              onClick={() => setIsOpen(prev => !prev)}
              className="rounded-full p-2 transition-colors hover:bg-[#3F3F3F]"
            >
              <Menu size={23} />
            </button>}
            <Link to="/" className="h-10 w-28 overflow-hidden sm:h-12 sm:w-36">
              <img className="h-full w-full scale-[1.053] object-cover" src={youtubeHome} alt="myTube home" />
            </Link>
          </div>

          <form onSubmit={handleSearchSubmit} className="search mx-4 hidden h-10 w-full max-w-146 items-center overflow-hidden rounded-full bg-white text-black dark:border dark:border-[#484646d0] dark:bg-[#121212] dark:text-white sm:flex lg:mx-8">
            <input
              value={searchQuery}
              onChange={event => handleSearchChange(event.target.value)}
              className="h-full min-w-0 flex-1 bg-transparent pl-4 text-base outline-none placeholder:text-[#888]"
              type="text"
              aria-label="Search"
              placeholder="Search"
            />
            <button
              type="submit"
              aria-label="Search"
              className="flex h-full shrink-0 items-center rounded-r-full bg-[#222222] hover:bg-[#2f2f2f] px-5 cursor-pointer"
            >
              <Search size={21} />
            </button>
          </form>

          <div className="rightPart flex shrink-0 items-center gap-1 sm:gap-2">
            <button
              type="button"
              aria-label="Open search"
              onClick={() => setIsMobileSearchOpen(true)}
              className="rounded-full p-2 transition-colors hover:bg-[#3F3F3F] sm:hidden"
            >
              <Search size={22} />
            </button>

            <button type="button" aria-label="Voice search" className="hidden rounded-full p-3 sm:inline-flex">
              <Mic size={22} />
            </button>

            <button
              type="button"
              disabled={isAuthLoading}
              onClick={handleClick}
              className={`flex items-center gap-1 rounded-full px-2.5 py-2 transition-colors sm:gap-2 sm:px-4 ${isAuthLoading ? 'cursor-not-allowed bg-[#3F3F3F] text-gray-400 opacity-60' : 'cursor-pointer bg-[#3F3F3F] text-white hover:bg-[#4b4b4b] active:bg-[#555]'}`}
            >
              <Plus size={22} />
              <span className="hidden text-sm font-medium sm:inline">Create</span>
            </button>

            <button
              type="button"
              aria-label="Notifications"
              className="cursor-pointer rounded-full p-2 transition-colors hover:bg-[#3F3F3F] sm:p-3"
            >
              <Bell size={22} />
            </button>
          </div>
        </>
      )}
    </div>
  )
}
export default Navbar
