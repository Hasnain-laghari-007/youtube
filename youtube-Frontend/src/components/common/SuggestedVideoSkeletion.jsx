const SuggestedVideoSkeletion = () => {
  return (
    <div aria-hidden="true" className="flex flex-col gap-2 motion-safe:animate-pulse lg:flex-row">
      <div className="aspect-video w-full shrink-0 rounded-lg bg-[#272727] lg:w-1/2" />
      <div className="min-w-0 flex-1 space-y-2 py-1">
        <div className="h-3.5 w-full rounded bg-[#272727]" />
        <div className="h-3.5 w-4/5 rounded bg-[#272727]" />
        <div className="mt-3 h-2.5 w-1/2 rounded bg-[#272727]" />
        <div className="h-2.5 w-2/5 rounded bg-[#272727]" />
      </div>
    </div>
  )
}

export default SuggestedVideoSkeletion
