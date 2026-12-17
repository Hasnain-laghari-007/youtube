import { useState } from 'react'
import { useNavigate } from "react-router-dom"
import { api } from "../../api/axios.js"
import toast from "react-hot-toast"
import { LogOut } from "lucide-react"
import { useAuthStore } from '../../store/useAuthStore.js'

const Logout = () => {
    let clearUser = useAuthStore(s => s.clearUser)
    const navigate = useNavigate()
    const [logoutDiv, setLogoutDiv] = useState(false)
    const [logoutProcess, setLogoutProcess] = useState(false)

    async function handleClick() {
        setLogoutProcess(true)
        try {

            let res = await api.post("/users/logout")
            toast.success( res.data?.message || "Logout Successfully!")
            setLogoutDiv(false)
            navigate("/")
            clearUser()
        } catch (error) {
            toast.error(error.response?.data?.message || "SomeThing went wrong")
        }
        finally {
            setLogoutProcess(false)
        }
    }

    return (
        <div>
            <button onClick={() => setLogoutDiv(true)} className='inline-flex h-8 cursor-pointer items-center justify-center whitespace-nowrap rounded-sm bg-[#272727] px-5 text-sm font-semibold text-[#f1f1f1] transition-colors hover:bg-[#3f3f3f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3ea6ff]'>Log out</button>
            {

                logoutDiv &&

                <div className='fixed inset-0 z-300 flex items-center justify-center bg-black/75 p-4 backdrop-blur-[2px]'>

                    {/*logout Dailog Box*/}
                    <div role="dialog" aria-modal="true" aria-labelledby="logout-heading" className="logoutBox w-full max-w-md overflow-hidden rounded-2xl border border-[#3a3a3a] bg-[#212121] p-6 text-[#f1f1f1] shadow-[0_16px_64px_rgba(0,0,0,0.65)] sm:p-7">
                        <div className="flex items-start gap-4">
                            <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#303030] text-[#f1f1f1]">
                                <LogOut size={20} strokeWidth={1.8} aria-hidden="true" />
                            </span>
                            <div className="pt-0.5">
                                <p id="logout-heading" className='text-xl font-semibold tracking-tight'>Log out?</p>
                                <p className='mt-2 text-sm leading-6 text-[#aaa]'>Are you sure you want to log out?</p>
                            </div>
                        </div>
                        <div className='mt-7 flex flex-col-reverse justify-end gap-2 sm:flex-row'>
                            <button onClick={() => setLogoutDiv(false)} className='cancelBtn inline-flex h-10 cursor-pointer items-center justify-center rounded-full px-5 text-sm font-semibold text-[#aaa] transition-colors hover:bg-[#303030] hover:text-[#f1f1f1] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3ea6ff]'>
                                Cancel
                            </button>
                            <button disabled={logoutProcess} onClick={handleClick} className='logoutBtn inline-flex h-10 min-w-24 cursor-pointer items-center justify-center rounded-full bg-[#f1f1f1] px-5 text-sm font-semibold text-[#0f0f0f] transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3ea6ff] disabled:opacity-70'>
                                {
                                    logoutProcess ? <span className='size-4 animate-spin rounded-full border-2 border-current border-t-transparent' /> : "Log out"
                                }
                            </button>
                        </div>
                    </div>

                </div>
            }

        </div>
    )
}

export default Logout
