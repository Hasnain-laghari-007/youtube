import React from 'react'

const ThumbnailPreview = ({ imgSrc, preview, setPreview }) => {
  return (
    <div
      className={`fixed top-0 left-0 z-300 w-screen min-h-screen flex items-center justify-center bg-black/85 px-4 transition-opacity ${
        preview ? "z-100 opacity-100 duration-150" : "opacity-0 duration-150 -z-100 pointer-events-none"
      }`}
    >
      <div className="relative w-full max-w-xl rounded-xl border border-[#454545] bg-[#181818] aspect-video">
        <button
        type='button'
          onClick={() => setPreview(false)}
          className="absolute -top-8 -right-9 w-11 h-11 rounded-[50%] flex items-center justify-center cursor-pointer"
        >
          <span className='text-4xl rotate-45 p-4 hover:scale-140 duration-150'>+</span>
        </button>
        {
          imgSrc && <img src={imgSrc} alt="Thumbnail" className="w-full h-full object-cover" />
        }
      </div>
    </div>
  )
}

export default React.memo(ThumbnailPreview)