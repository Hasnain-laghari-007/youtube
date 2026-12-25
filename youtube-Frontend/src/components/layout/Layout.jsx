import { Outlet } from 'react-router-dom'
import { useRef } from 'react'
import Navbar from './Navbar'
import SideBar from './SideBar'
import OverlaySideBar from "./OverlaySideBar.jsx"
import SideBarContext from '../../context/SideBarContext.jsx'

const Layout = ({ showSidebar = true }) => {
    const scrollContainerRef = useRef(null)

    return <SideBarContext>
        <Navbar showMenu={showSidebar} />
        <div className='flex h-[calc(100dvh-56px)] w-full'>
            {showSidebar && <SideBar />}
            <div ref={scrollContainerRef} className='min-w-0 flex-1 overflow-y-auto'>
                <Outlet context={scrollContainerRef} />
            </div>
        </div>
        {showSidebar && <OverlaySideBar />}
    </SideBarContext>

}

export default Layout
