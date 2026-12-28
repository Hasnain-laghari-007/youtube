import { useState, useEffect } from "react"
import { useForm } from "react-hook-form"
import { api } from "../api/axios.js"
import { useNavigate, useSearchParams } from "react-router-dom"
import toast from "react-hot-toast"
import { NavLink } from "react-router-dom"
import { useAuthStore } from "../store/useAuthStore.js"

const Login = () => {
  const [showPass, setShowPass] = useState(false)
  const [searchParams] = useSearchParams()
  const redirect = searchParams.get("redirect")
  const loginRequired = searchParams.get("required") === "1" || Boolean(redirect)
  const navigate = useNavigate()
  const setUser = useAuthStore(s => s.setUser)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm()


  async function login(data) {
    const val = data.username_Email
    const password = data.password
    try {
      await toast.promise(
        api.post("/users/login", {
          UsernameOrEmail: val,
          password: password
        }),
        {
          loading: 'Logging in...',
          success: res => `Welcome back, ${res.data?.data?.username || ""}`,
          error: err => err.response?.data?.message,
        }
      );
      const user = await api.get("/users/current-user")
      setUser(user.data?.data)
      if (redirect && redirect.startsWith("/") && !redirect.startsWith("//")) {
        navigate(redirect)
        return
      }
      navigate("/")
    } catch (error) { }
  }

  useEffect(() => {
    if (!loginRequired) return

    toast('Please login!', {
      duration: 3000,
      className: '!bg-gray-900 !text-white border border-gray-500',
      id: "myToast"
    });
  }, [loginRequired])


  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-[#0f0f0f] px-4 py-10 text-[#f1f1f1]">
      <div className="w-full max-w-md rounded-3xl border border-[#303030] bg-[#171717] p-6 sm:p-9">
        <h1 className="mb-7 text-3xl font-semibold tracking-tight">Sign in</h1>

        <form className="flex flex-col gap-y-5" onSubmit={handleSubmit(login)}>

          <div>
            <label htmlFor="login-identifier" className="mb-2 block text-sm font-medium">Username or email</label>

            <input
              {...register("username_Email", {
                required: "Username or Email is required!",
              })}
              id="login-identifier"
              type="text"
              className="h-12 w-full rounded-xl border border-[#525252] bg-[#101010] px-4 transition-colors focus:border-[#f1f1f1] focus:outline-none"
            />
            
            {errors.username_Email && <span className="mt-2 block text-sm text-red-400">{errors.username_Email.message}</span>}

          </div>

          <div>
            <label htmlFor="login-password" className="mb-2 block text-sm font-medium">Password</label>

            <div className="relative w-full h-12">

              <input
                {...register("password", {
                  required: "Password is required!",
                  pattern: {
                    value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^\w\s]).{8,}$/,
                    message: "Must contain 8+ characters, numbers, special letters "
                  }
                })}
                id="login-password"
                type={showPass ? "text" : "password"}
                className="h-full w-full rounded-xl border border-[#525252] bg-[#101010] pl-4 pr-20 transition-colors focus:border-[#f1f1f1] focus:outline-none"
              />

              <button type="button" onClick={() => setShowPass(prev => !prev)} className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer rounded-full px-3 py-2 text-xs font-medium text-[#c4c4c4] transition-colors hover:bg-[#303030] hover:text-white">
                {showPass ? "Hide" : "Show"}
              </button>

            </div>

            {errors?.password && <span className="mt-2 block text-sm text-red-400">{errors?.password?.message}</span>}

          </div>

          <button disabled={isSubmitting} type="submit" className="w-full cursor-pointer rounded-full bg-[#f1f1f1] py-3 text-sm font-semibold text-[#0f0f0f] transition-colors hover:bg-white disabled:cursor-not-allowed disabled:opacity-50">
            Sign in
          </button>

          <p className="text-center text-sm text-[#aaaaaa]">Don't have an account?{" "}
            <NavLink className="font-medium text-[#f1f1f1] underline underline-offset-4 hover:text-white" to="/signup">
              Signup
            </NavLink>
          </p>

        </form>
      </div>
    </div>
  )
}

export default Login
