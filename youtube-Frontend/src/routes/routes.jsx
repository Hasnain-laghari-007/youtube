import { createBrowserRouter, Outlet, redirect } from "react-router-dom";
import Layout from "../components/layout/Layout.jsx";
import Home from "../pages/Home.jsx";
import SignUp from "../pages/SignUp.jsx";
import UserProfile from "../pages/UserProfile.jsx";
import Login from "../pages/Login.jsx";
import VideoUpload from "../pages/VideoUpload.jsx";
import Profile from "../pages/Profile.jsx"
import ApiLoader from "../components/common/ApiLoader.jsx"
import { api } from "../api/axios.js";
import toast from "react-hot-toast";
import WatchPage from "../pages/WatchPage.jsx";
import History from "../pages/History.jsx";
import Search from "../pages/Search.jsx";

const RootLayout = () => {
    return (
        <>
            <ApiLoader />
            <Outlet />
        </>
    )
}

const router = createBrowserRouter([
    {
        element: <RootLayout />,
        children: [
            {
                element: <Layout />,
                children: [
                    {
                        index: true,
                        element: <Home />,
                        loader: async () => {
                            try {
                                const response = await api.get("/videos/videoPage", { params: { page: 1, limit: 6 } })
                                const { docs : videos, page, totalPages } = response.data?.data
                                return { videos, page, totalPages }
                            } catch (error) {
                                toast.error(error.response?.data?.message || "Something went wrong!")
                                return { videos: [] }
                            }
                        }
                    },
                    {
                        path: "/results",
                        element: <Search />,
                        loader: async ({ request }) => {
                            const url = new URL(request.url)
                            const searchQuery = url.searchParams.get("search_query")?.trim() || ""
                            const page = Math.max(1, Number.parseInt(url.searchParams.get("page") || "1", 10) || 1)

                            if (!searchQuery) {
                                return { videos: [], searchQuery, totalResults: 0 }
                            }

                            try {
                                const response = await api.get("/videos/videoPage", {
                                    params: { search_query: searchQuery, page, limit: 20 },
                                })
                                const result = response.data?.data
                                return {
                                    videos: result?.docs || [],
                                    searchQuery,
                                    totalResults: result?.totalDocs || 0,
                                    page: result?.page || page,
                                    totalPages: result?.totalPages || 1,
                                }
                            } catch {
                                return { videos: [], searchQuery, totalResults: 0, loadError: true }
                            }
                        },
                    },
                    {
                        path: "/history",
                        element: <History />,
                        loader: async () => {
                            try {
                                const response = await api.get("/users/watch-history")
                                return { history: response.data?.data || [] }
                            } catch (error) {
                                if (error.response?.status === 401) {
                                    return redirect(`/login?redirect=${encodeURIComponent("/history")}`)
                                }
                                toast.error(error.response?.data?.message || "Could not load watch history")
                                return { history: [], loadError: true }
                            }
                        }
                    },
                    // Video Upload Page Route
                    {
                        path: "/upload-video",
                        element: <VideoUpload />,
                        loader: async () => {
                            try {
                                await api.get("/users/current-user")
                                return null
                            } catch (error) {
                                if (error.response?.status === 401) {
                                    return redirect("/login?required=1")
                                }
                                toast.error(error.response?.data?.message || "Something went wrong!")
                                return null
                            }
                        }
                    },
                    // My Profile Page Route
                    {
                        path: "/profile",
                        element: <Profile />,
                        loader: async () => {
                            try {
                                const [Data, Videos] = await Promise.all([api.get("/users/current-user"), api.get("/videos/get-current-user-videos")])
                                return { currentUser: Data.data?.data, userVideos: Videos.data.data }
                            } catch (error) {
                                if (error.response?.status === 401) {
                                    return redirect("/login?required=1")
                                }
                                toast.error(error.response?.data?.message || "Something went wrong!");
                                return { currentUser: null, userVideos: [] };
                            }
                        }
                    },
                    // User Profile Page Route
                    {
                        path: "/user/:username",
                        element: <UserProfile />,
                        loader: async ({ params }) => {
                            try {
                                const res = await api.get(`/users/channel/${params.username}`)
                                return { user: res.data.data }
                            } catch (error) {
                                toast.error(error.response?.data?.message || "Something went wrong!")
                                return { user: {} }
                            }
                        }
                    },
                ]
            },
            // login Page Route
            {
                path: "/login",
                element: <Login />,
                loader: async () => {
                    try {
                        await api.get("/users/current-user")
                        return redirect("/")
                    } catch {
                        return null
                    }
                }
            },
            // Sign up Page Route
            {
                path: "/signup",
                element: <SignUp />
            },
            {
                element: <Layout showSidebar={false} />,
                children: [
                    // Watch Page Route
                    {
                        path: "/watch/:id",
                        element: <WatchPage />,
                        loader: async ({ params }) => {
                            try {
                                let response = await api.get(`/videos/video/${params.id}`, {
                                    params: { includeComments: false }
                                })
                                return { video: response.data?.data }
                            } catch (error) {
                                if (error.response?.status === 404) {
                                    return { video: {}, notFound: true }
                                }
                                toast.error(error.response?.data?.message || "Something went wrong!")
                                return { video: {} }
                            }
                        }
                    }
                ]
            }
        ]
    }
])

export { router }
