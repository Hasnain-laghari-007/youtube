import { House, Play, TvMinimalPlay, History } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import Logout from '../common/Logout.jsx';
import { useAuthStore } from '../../store/useAuthStore.js';
import defaultAvatar from '../../assets/avatar.png';

const sideBarItems = [
  { id: 1, name: "Home", icon: <House />, path: "/" },
  { id: 2, name: "Shorts", icon: <Play />, path: null },
  { id: 3, name: "Subscriptions", icon: <TvMinimalPlay />, path: null },
  { id: 5, name: "History", icon: <History />, path: "/history" },
];

const itemClass =
  "px-1 py-4 flex flex-col items-center space-y-2 rounded-lg duration-150 hover:bg-[#272727] cursor-pointer";

const SideBar = () => {
  let user = useAuthStore(s => s.user)
  const items = user ? [...sideBarItems, {
    id: 4,
    name: "You",
    icon: <img src={user.avatar || defaultAvatar} alt="" className="size-6 rounded-full object-cover" />,
    path: "/profile",
  }] : sideBarItems;
  return (
    <ul className="sideBar h-full hidden sm:inline-block pl-1 pr-5 pt-4">
      {items.map((item) => (
        <li key={item.id}>
          {item.path ? (
            <NavLink
              to={item.path}
              end
              className={({ isActive }) =>
                `${itemClass} ${isActive ? "bg-[#272727]" : ""}`
              }
            >
              <span>{item.icon}</span>
              <span className="text-[10px]">{item.name}</span>
            </NavLink>
          ) : (
            <div className={itemClass}>
              <span>{item.icon}</span>
              <span className="text-[10px]">{item.name}</span>
            </div>
          )}
        </li>
      ))}
      {
        user && <Logout/>
      }
    </ul>
  );
};

export default SideBar;
