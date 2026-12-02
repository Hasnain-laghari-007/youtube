import { useForm } from "react-hook-form"
import { Check, Plus, Trash, TvMinimal, UploadCloud, X } from "lucide-react"
import { api } from "../api/axios.js"
import React, { useRef, useState } from "react"
import { useNavigate } from "react-router-dom"
import toast from "react-hot-toast"
import axios from "axios"
import ThumbnailPreview from "../components/common/ThumbnailPreview.jsx"
import VideoPreview from "../components/common/VideoPreview.jsx"

const VideoUpload = () => {
  const navigate = useNavigate()
  const [preview, setPreview] = useState(false)
  const [videoPreview, setVideoPreview] = useState(false)
  const [video, setVideo] = useState(null)
  const { register, handleSubmit, formState: { errors, isSubmitting }, } = useForm()
  const customInputRef = useRef(null)
  const [thumbnail, setThumbnail] = useState(null)
  const videoUrlRef = useRef(null)
  const controllerRef = useRef(null)
  const [progress, setProgress] = useState(0)
  const [uploadStatus, setUploadStatus] = useState("idle")
  const [uploadedVideo, setUploadedVideo] = useState(null)

  const { ref: registerRef, onChange: videoOnChange, ...videoRest } = register("video", {
    required: "Must upload video!",
    validate: (video) =>
      video?.[0]?.type.startsWith("video/") || "Only Video File is allowed",
  })

  const { onChange: thumbOnChange, ...thumbRest } = register("thumbnail", {
    required: "Thumbnail is required!",
    validate: {
      isImage: (files) =>
        files?.[0]?.type.startsWith("image/") || "Thumbnail must be an image",
      allowedType: (files) =>
        ["image/jpeg", "image/png", "image/webp"].includes(files?.[0]?.type) ||
        "Only JPG, PNG or WEBP is allowed",
      maxSize: (files) =>
        files?.[0]?.size <= 5 * 1024 * 1024 || "Thumbnail must be under 5MB",
    },
  })


  async function Submit(data) {
    const formData = new FormData()
    formData.append("title", data.title)
    formData.append("description", data.description)
    formData.append("Thumbnail", data.thumbnail[0])
    try {
      const res = await api.patch(`/videos/video/${uploadedVideo?._id}`, formData)
      toast.success(res.data.message)
      navigate("/")
    } catch (error) {
      toast.error(error.response?.data?.message || error.message)
    }
  }
  function onErrors(errors) {
    const firstError = Object.values(errors)[0]
    toast.error(firstError.message)
  }

  async function handleChange(e) {
    const file = e.target.files[0]
    if (!file) return
    if (!file.type.startsWith("video/")) { toast.error("File must be a video!"); return }
    setProgress(0)
    setUploadStatus("uploading")

    const formData = new FormData()
    formData.append("Video", file)

    try {
      controllerRef.current = new AbortController()
      const response = await api.post("/videos/upload-video", formData,
        {
          onUploadProgress: (event) => {
            if (!event.total) return
            setProgress(Math.round((event.loaded * 100) / event.total))
          },
          signal: controllerRef.current?.signal
        })
      setUploadedVideo(response.data.data)
      setUploadStatus("success")
    } catch (error) {
      if (axios.isCancel(error)) {
        setProgress(0)
        setUploadStatus("idle")
        return
      }
      toast.error(error.response?.data?.message || error.message)
      setProgress(0)
      setUploadStatus("idle")
    }
  }

  function clickInput() {
    if (customInputRef.current) {
      customInputRef.current.click()
    }
  }
  function handleThumbnailChange(e) {
    const file = e.target.files[0]
    if (thumbnail) URL.revokeObjectURL(thumbnail)
    setThumbnail(file && file.type.startsWith("image/") ? URL.createObjectURL(file) : null)
  }
  function handleVideoChange(e) {
    const video = e.target.files[0]
    if (video && video.type.startsWith("video/")) {
      if (videoUrlRef.current) URL.revokeObjectURL(videoUrlRef.current)
      videoUrlRef.current = URL.createObjectURL(video)
      setVideo(videoUrlRef.current)
      return
    }
    setVideo(null)
  }
  async function deleteVideo(e) {
    if(video) URL.revokeObjectURL(video) 
    setVideoPreview(false)
    customInputRef.current = null
    setUploadStatus("idle")
    setProgress(0)
    if(uploadedVideo?._id){
      await api.delete(`/videos/delete/${uploadedVideo?._id}`)
    }
    setUploadedVideo(null)
  }


  return (
    <main className="videoForm h-full w-full overflow-y-auto bg-[#0F0F0F] text-[#F1F1F1]">
      <form
        className="mx-auto flex w-full max-w-[1180px] flex-col px-4 py-6 sm:px-6 lg:px-8 lg:py-8"
        onSubmit={handleSubmit(Submit, onErrors)}
      >
        <header className="mb-6 flex items-end justify-between border-b border-[#303030] pb-5">
          <div>
            <p className="mb-1 text-sm text-[#AAAAAA]">Creator studio</p>
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Add video</h1>
          </div>
          <span className={`hidden items-center gap-2 rounded-full px-3 py-1.5 text-sm sm:flex ${
            uploadStatus === "success" ? "bg-[#26352D] text-[#91D7A8]" : "bg-[#282828] text-[#AAAAAA]"
          }`}>
            {uploadStatus === "success" ? <Check size={16} /> : <span className="h-2 w-2 rounded-full bg-[#AAAAAA]" />}
            {uploadStatus === "success" ? "Video ready" : "Not uploaded"}
          </span>
        </header>

        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.45fr)_minmax(320px,.55fr)]">
          <section className="min-w-0">
            <div
              className={`videoField relative flex min-h-72 items-center justify-center overflow-hidden rounded-2xl border transition-colors sm:min-h-[360px] ${
                uploadStatus === "success"
                  ? "border-[#3A3A3A] bg-[#181818]"
                  : "border-dashed border-[#555] bg-[linear-gradient(135deg,#181818_0%,#111_100%)]"
              }`}
            >
              <input
                {...videoRest}
                ref={(element) => {
                  registerRef(element)
                  customInputRef.current = element
                }}
                onChange={(e) => {
                  videoOnChange(e)
                  handleChange(e)
                  handleVideoChange(e)
                }}
                className="hidden"
                type="file"
                id="videofield"
                accept="video/*"
              />

              {uploadStatus === "idle" && (
                <div className="flex max-w-sm flex-col items-center px-6 text-center">
                  <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-[#FF0033] text-white shadow-[0_12px_40px_rgba(255,0,51,.18)]">
                    <UploadCloud size={30} strokeWidth={1.8} />
                  </div>
                  <h2 className="text-xl font-semibold">Choose a video</h2>
                  <p className="mt-2 text-sm leading-6 text-[#AAAAAA]">Drag and drop is not required. Select a file from your device.</p>
                  <button
                    type="button"
                    onClick={clickInput}
                    className="mt-5 flex cursor-pointer items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-[#0F0F0F] transition-colors hover:bg-[#DDDDDD] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#3EA6FF]"
                  >
                    <Plus size={18} />
                    Select video
                  </button>
                </div>
              )}

              {uploadStatus === "uploading" && (
                <div className="flex w-full max-w-sm flex-col items-center px-6 text-center">
                  <div className="mb-5 h-14 w-14 animate-spin rounded-full border-2 border-[#FF0033] border-t-transparent" />
                  <p className="text-lg font-semibold">Uploading video</p>
                  <p className="mt-1 text-sm text-[#AAAAAA]">{progress}% complete</p>
                  <progress
                    value={progress}
                    max={100}
                    className="mt-5 h-1.5 w-full overflow-hidden rounded-full appearance-none [&::-webkit-progress-bar]:bg-[#303030] [&::-webkit-progress-value]:bg-[#FF0033] [&::-moz-progress-bar]:bg-[#FF0033]"
                  />
                </div>
              )}

              {uploadedVideo && uploadStatus === "success" && (
                <div className="flex h-full min-h-72 w-full flex-col items-center justify-center px-6 text-center sm:min-h-[360px]">
                  <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#26352D] text-[#91D7A8]">
                    <Check size={28} />
                  </div>
                  <h2 className="text-xl font-semibold">Video uploaded</h2>
                  <p className="mt-2 max-w-sm break-all text-sm text-[#AAAAAA]">{uploadedVideo.originalName || "Your video is ready for details"}</p>
                  <div className="mt-5 flex gap-2">
                    <button
                      type="button"
                      onClick={() => setVideoPreview(true)}
                      className="flex cursor-pointer items-center gap-2 rounded-full border border-[#454545] px-4 py-2 text-sm font-medium hover:bg-[#303030]"
                    >
                      <TvMinimal size={17} />
                      Preview
                    </button>
                    <button
                      type="button"
                      onClick={deleteVideo}
                      aria-label="Remove uploaded video"
                      className="flex cursor-pointer items-center justify-center rounded-full border border-[#454545] px-3 text-[#FF8A9A] hover:bg-[#303030]"
                    >
                      <Trash size={17} />
                    </button>
                  </div>
                </div>
              )}
              <VideoPreview videoSrc={video} videoPreview={videoPreview} setVideoPreview={setVideoPreview} />
            </div>
          </section>

          <aside className="rounded-2xl border border-[#303030] bg-[#181818] p-5 sm:p-6">
            <div className="mb-5">
              <h2 className="text-lg font-semibold">Video details</h2>
              <p className="mt-1 text-sm text-[#AAAAAA]">Add the information viewers see.</p>
            </div>

            <div className="flex flex-col gap-5">
              <label className="flex flex-col gap-2 text-sm font-medium" htmlFor="title">
                Title
                <input
                  {...register("title", {
                    required: "Title is required!",
                    maxLength: { value: 300, message: "Title must be less than 300 characters" }
                  })}
                  className="h-12 w-full rounded-lg border border-[#454545] bg-[#0F0F0F] px-3 text-base font-normal outline-none transition-colors focus:border-[#3EA6FF]"
                  type="text"
                  id="title"
                  placeholder="Add a clear title"
                />
                {errors.title && <span className="font-normal text-[#FF8A9A]">{errors.title.message}</span>}
              </label>

              <label className="flex flex-col gap-2 text-sm font-medium" htmlFor="description">
                Description
                <textarea
                  {...register("description")}
                  className="min-h-32 w-full resize-none rounded-lg border border-[#454545] bg-[#0F0F0F] p-3 text-base font-normal leading-6 outline-none transition-colors focus:border-[#3EA6FF]"
                  id="description"
                  placeholder="Tell viewers what this video is about"
                />
              </label>

              <div className="flex flex-col gap-2 text-sm font-medium">
                Thumbnail
                <label
                  htmlFor="thumbnailInput"
                  className="flex min-h-24 cursor-pointer items-center justify-center rounded-lg border border-dashed border-[#555] bg-[#0F0F0F] px-4 text-center text-sm font-normal text-[#AAAAAA] hover:border-[#777]"
                >
                  {thumbnail ? "Thumbnail selected — choose another" : "Choose JPG, PNG or WEBP"}
                </label>
                <input
                  {...thumbRest}
                  id="thumbnailInput"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => {
                    thumbOnChange(e)
                    handleThumbnailChange(e)
                  }}
                  className="hidden"
                  type="file"
                />
                {thumbnail && (
                  <button
                    disabled={!thumbnail}
                    onClick={() => setPreview(true)}
                    type="button"
                    className="mt-1 flex h-10 cursor-pointer items-center justify-center rounded-lg border border-[#454545] text-sm font-medium hover:bg-[#303030]"
                  >
                    Preview thumbnail
                  </button>
                )}
              </div>
            </div>
          </aside>
        </div>

        <div className="mt-6 flex items-center justify-between border-t border-[#303030] pt-5">
          <button
            onClick={() => controllerRef.current?.abort()}
            type="button"
            className="flex cursor-pointer items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium text-[#CCCCCC] hover:bg-[#303030]"
          >
            <X size={17} />
            Cancel
          </button>
          <button
            type="submit"
            disabled={uploadStatus !== "success" || isSubmitting}
            className="cursor-pointer rounded-full bg-[#FF0033] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#E0002D] disabled:cursor-not-allowed disabled:bg-[#303030] disabled:text-[#777]"
          >
            {isSubmitting ? "Publishing..." : "Publish"}
          </button>
        </div>

        <ThumbnailPreview imgSrc={thumbnail} preview={preview} setPreview={setPreview} />
      </form>
    </main>
  )
}

export default VideoUpload