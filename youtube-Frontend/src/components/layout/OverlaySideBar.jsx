import { House, Play, Bell, History, Menu, Clock, ThumbsUp, ArrowDownToLine } from "lucide-react"
import { useContext } from "react"
import { sideBarContext } from "../../context/SideBarContext.jsx"
import logoImg from "../../assets/youtube-logo-icon.jpg"
import { Link } from "react-router-dom"
import { useAuthStore } from "../../store/useAuthStore.js"
import defaultAvatar from "../../assets/avatar.png"

const OverlaySideBar = () => {
    let { isOpen, setIsOpen } = useContext(sideBarContext)
    const user = useAuthStore(s => s.user)
    const items = [
        {
            icon: <House />,
            Name: "Home"
        },
        {
            icon: <Play />,
            Name: "Shorts"
        },
        {
            icon: <Bell />,
            Name: "Subscriptions"
        },
        ...(user ? [{
            icon: <img src={user.avatar || defaultAvatar} alt="" className="size-6 shrink-0 rounded-full object-cover" />,
            Name: "Your channel",
            path: "/profile"
        }] : []),
        {
            icon: <History />,
            Name: "History",
            path: "/history"
        },
        {
            icon: <Menu />,
            Name: "Playlists"
        },
        {
            icon: <Clock />,
            Name: "Watch later"
        },
        {
            icon: <ThumbsUp />,
            Name: "Liked videos"
        },
        {
            icon: <Play />,
            Name: "Your videos"
        },
        {
            icon: <ArrowDownToLine />,
            Name: "Downloads"
        }
    ]

    return (
        <div className={`fixed top-0 left-0  w-full h-screen ${isOpen ? "opacity-100 z-201" : "opacity-0 -z-10"} transition-all bg-[#00000095]`}

            onClick={(e) => {
                if (e.target === e.currentTarget) setIsOpen(false)
            }
            }>
            <div className={`slidingSideBar flex flex-col h-full sm:w-[20%] w-[60%] bg-[#0F0F0F] px-5 overflow-auto ${isOpen ? 'translate-x-0' : '-translate-x-100'} transition-transform duration-150`}>

                <div className="Logo flex h-12 mt-4 ">
                    <button className="cursor-pointer" onClick={() => setIsOpen(prev => !prev)}>
                        <Menu />
                    </button>
                    <div className="logo_2 w-full h-full">
                        <img className="w-full h-full object-cover" src={logoImg} />
                    </div>
                </div>
                <hr className="mb-5 mt-10 text-[#4e4e4e]" />
                <ul className="flex flex-col w-full">
                    {
                        items.map((item, idx) => (
                            <li key={idx}>
                                {item.path ? (
                                    <Link
                                        to={item.path}
                                        onClick={() => setIsOpen(false)}
                                        className="flex w-full gap-x-5 rounded-lg p-2 text-[15px] duration-150 hover:bg-[#3D3D3D] focus-visible:outline focus-visible:outline-white"
                                    >
                                        {item.icon}
                                        <span>{item.Name}</span>
                                    </Link>
                                ) : (
                                    <div className="flex w-full gap-x-5 rounded-lg p-2 text-[15px] duration-150 hover:bg-[#3D3D3D]">
                                        {item.icon}
                                        <span>{item.Name}</span>
                                    </div>
                                )}
                            </li>
                        ))
                    }
                </ul>

            </div>
        </div>
    )
}

export default OverlaySideBar
