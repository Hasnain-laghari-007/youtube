import logo from "../assets/youtube-logo-icon.jpg"
import { NavLink } from "react-router-dom"
import { useForm } from "react-hook-form"
import { useState } from "react"
import { api } from "../api/axios.js"
import { useNavigate } from "react-router-dom"
import toast from "react-hot-toast"
import { Eye, EyeOff, Mail, UserRound, AtSign, LockKeyhole, ImagePlus } from "lucide-react"

const SignUp = () => {
    const navigate = useNavigate()
    const [showPass, setShowPass] = useState(false)
    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm()

    async function submit(data) {
        const formData = new FormData()
        formData.append("username", data.username)
        formData.append("password", data.password)
        formData.append("email", data.email)
        formData.append("fullName", data.fullName)
        formData.append("avatar", data.avatar[0])
        formData.append("coverImage", data.coverImage[0])
        try {
            await toast.promise(
                api.post("/users/register-user", formData),
                {
                    loading: "Registering...",
                    success: "Successfully Registered!",
                    error: (err) =>
                        err.response?.data?.message || err.message || "Registration failed",
                }
            );
            navigate("/login");
        } catch (error) {
            console.error(error); // toast already show the error
        }
    }

    return (
        <div className="min-h-screen w-full flex items-center justify-center overflow-y-auto bg-[#090909] px-4 py-8 sm:px-6 lg:px-10"
            style={{
                backgroundImage:
                    "radial-gradient(circle at 15% 20%, rgba(62,166,255,0.10), transparent 28%), radial-gradient(circle at 85% 80%, rgba(62,166,255,0.06), transparent 26%)"
            }}>

            <div className="signupDiv w-full max-w-5xl overflow-hidden rounded-3xl border border-white/[0.08] bg-[#121212] shadow-[0_24px_80px_-20px_rgba(0,0,0,0.85)] lg:grid lg:grid-cols-[0.78fr_1.22fr]">

                <aside className="relative hidden min-h-full flex-col justify-between overflow-hidden border-r border-white/[0.08] bg-gradient-to-br from-[#171717] via-[#111111] to-[#0d1c28] p-8 lg:flex">
                    <div className="absolute -left-24 -top-24 h-64 w-64 rounded-full bg-[#3ea6ff]/10 blur-3xl" />
                    <div className="relative z-10 flex items-center gap-3">
                        <img className="h-12 w-12 rounded-xl border border-white/10 object-contain bg-white/[0.04] p-1" src={logo} alt="YouTube" />
                        <span className="text-sm font-semibold tracking-wide text-white">YouTube Clone</span>
                    </div>

                    <div className="relative z-10 my-16">
                        <p className="mb-4 text-xs font-semibold uppercase tracking-[0.28em] text-[#65b8ff]">Join the community</p>
                        <h1 className="max-w-sm text-4xl font-bold leading-tight text-white">
                            Create. Share. <span className="text-[#65b8ff]">Discover.</span>
                        </h1>
                        <p className="mt-5 max-w-sm text-sm leading-6 text-[#aaaaaa]">
                            Create your channel and start sharing videos with your audience.
                        </p>
                    </div>

                    <p className="relative z-10 text-xs text-[#777777]">Your next favorite creator journey starts here.</p>
                </aside>

                <main className="p-5 sm:p-8 lg:p-9">
                    <div className="mb-7 lg:hidden">
                        <img className="mx-auto h-16 w-16 rounded-2xl border border-white/10 bg-white/[0.04] object-contain p-1" src={logo} alt="YouTube" />
                    </div>

                    <div className="mb-7">
                        <h2 className="text-2xl font-bold text-white sm:text-3xl">Create your account</h2>
                        <p className="mt-2 text-sm text-[#a3a3a3]">Fill in the details below to get started.</p>
                    </div>

                    <form className="flex flex-col gap-5" onSubmit={handleSubmit(submit)}>
                        <div className="grid gap-5 sm:grid-cols-2">
                            <div className="flex flex-col gap-2">
                                <label htmlFor="fullName" className="text-sm font-medium text-[#d4d4d4]">Full name</label>
                                <div className="relative">
                                    <UserRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777777]" />
                                    <input
                                        id="fullName"
                                        {...register("fullName", {
                                            required: "Full name is required!"
                                        })}
                                        type="text"
                                        placeholder="Enter your full name"
                                        className="h-12 w-full rounded-xl border border-white/[0.10] bg-[#181818] pl-11 pr-4 text-sm text-white placeholder:text-[#686868] focus:border-[#3ea6ff] focus:outline-none focus:ring-4 focus:ring-[#3ea6ff]/10 transition-all"
                                    />
                                </div>
                                {errors?.fullName && <span className="text-xs text-red-400">{errors?.fullName?.message}</span>}
                            </div>

                            <div className="flex flex-col gap-2">
                                <label htmlFor="username" className="text-sm font-medium text-[#d4d4d4]">Username</label>
                                <div className="relative">
                                    <AtSign className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777777]" />
                                    <input
                                        id="username"
                                        {...register("username", {
                                            required: "Username is required!"
                                        })}
                                        type="text"
                                        placeholder="Choose a username"
                                        className="h-12 w-full rounded-xl border border-white/[0.10] bg-[#181818] pl-11 pr-4 text-sm text-white placeholder:text-[#686868] focus:border-[#3ea6ff] focus:outline-none focus:ring-4 focus:ring-[#3ea6ff]/10 transition-all"
                                    />
                                </div>
                                {errors?.username && <span className="text-xs text-red-400">{errors?.username?.message}</span>}
                            </div>

                            <div className="flex flex-col gap-2">
                                <label htmlFor="email" className="text-sm font-medium text-[#d4d4d4]">Email address</label>
                                <div className="relative">
                                    <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777777]" />
                                    <input
                                        id="email"
                                        {...register("email", {
                                            required: "Email is required!",
                                            pattern: {
                                                value: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
                                                message: "Invalid email!"
                                            }
                                        })}
                                        type="email"
                                        placeholder="you@example.com"
                                        className="h-12 w-full rounded-xl border border-white/[0.10] bg-[#181818] pl-11 pr-4 text-sm text-white placeholder:text-[#686868] focus:border-[#3ea6ff] focus:outline-none focus:ring-4 focus:ring-[#3ea6ff]/10 transition-all"
                                    />
                                </div>
                                {errors?.email && <span className="text-xs text-red-400">{errors?.email?.message}</span>}
                            </div>

                            <div className="flex flex-col gap-2">
                                <label htmlFor="password" className="text-sm font-medium text-[#d4d4d4]">Password</label>
                                <div className="relative">
                                    <LockKeyhole className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777777]" />
                                    <input
                                        id="password"
                                        {...register("password", {
                                            required: "Password is required!",
                                            pattern: {
                                                value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^\w\s]).{8,}$/,
                                                message: "Password must be 8+ characters with uppercase, lowercase, number and special character"
                                            }
                                        })}
                                        type={showPass ? "text" : "password"}
                                        placeholder="Create a password"
                                        className="h-12 w-full rounded-xl border border-white/[0.10] bg-[#181818] pl-11 pr-12 text-sm text-white placeholder:text-[#686868] focus:border-[#3ea6ff] focus:outline-none focus:ring-4 focus:ring-[#3ea6ff]/10 transition-all"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPass(prev => !prev)}
                                        aria-label={showPass ? "Hide password" : "Show password"}
                                        className="absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-[#8a8a8a] hover:bg-white/[0.07] hover:text-white cursor-pointer transition-colors">
                                        {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                    </button>
                                </div>
                                {errors?.password && <span className="text-xs text-red-400">{errors?.password?.message}</span>}
                            </div>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="flex flex-col gap-2">
                                <label htmlFor="avatar" className="flex items-center gap-2 text-sm font-medium text-[#d4d4d4]">
                                    <ImagePlus className="h-4 w-4 text-[#65b8ff]" />
                                    Avatar
                                </label>
                                <input
                                    id="avatar"
                                    {...register("avatar", {
                                        required: "Avatar Image is required*",
                                        validate: files => files[0]?.type.startsWith("image/") || "Only images are allowed"
                                    })}
                                    className="min-h-12 w-full cursor-pointer rounded-xl border border-dashed border-white/[0.16] bg-[#181818] p-2 text-xs text-[#888888] file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-[#3ea6ff]/15 file:px-3 file:py-2 file:text-xs file:font-medium file:text-[#65b8ff] hover:border-[#3ea6ff]/60 focus:border-[#3ea6ff] focus:outline-none focus:ring-4 focus:ring-[#3ea6ff]/10 transition-all"
                                    type="file"
                                />
                                {errors?.avatar && <span className="text-xs text-red-400">{errors?.avatar?.message}</span>}
                            </div>

                            <div className="flex flex-col gap-2">
                                <label htmlFor="coverImage" className="flex items-center gap-2 text-sm font-medium text-[#d4d4d4]">
                                    <ImagePlus className="h-4 w-4 text-[#65b8ff]" />
                                    Cover image
                                </label>
                                <input
                                    id="coverImage"
                                    {...register("coverImage", {
                                        required: 'Cover Image is required',
                                        validate: files => files[0]?.type.startsWith("image/") || "Only images are allowed"
                                    })}
                                    className="min-h-12 w-full cursor-pointer rounded-xl border border-dashed border-white/[0.16] bg-[#181818] p-2 text-xs text-[#888888] file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-[#3ea6ff]/15 file:px-3 file:py-2 file:text-xs file:font-medium file:text-[#65b8ff] hover:border-[#3ea6ff]/60 focus:border-[#3ea6ff] focus:outline-none focus:ring-4 focus:ring-[#3ea6ff]/10 transition-all"
                                    type="file"
                                />
                                {errors?.coverImage && <span className="text-xs text-red-400">{errors?.coverImage?.message}</span>}
                            </div>
                        </div>

                        <p className="text-center text-sm text-[#999999]">
                            Already have an account?{" "}
                            <NavLink className="font-medium text-[#65b8ff] hover:text-[#91cbff] hover:underline transition-colors" to="/login">
                                Login
                            </NavLink>
                        </p>

                        <button
                            disabled={isSubmitting}
                            type="submit"
                            className="flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#0879da] px-4 text-sm font-semibold text-white shadow-[0_10px_30px_-12px_rgba(62,166,255,0.75)] hover:bg-[#1689e8] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50 transition-all duration-200">
                            {isSubmitting ? (
                                <span className="flex items-center gap-2">
                                    Registering...
                                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                                </span>
                            ) : "Create account"}
                        </button>
                    </form>
                </main>
            </div>
        </div>
    )
}

export default SignUp