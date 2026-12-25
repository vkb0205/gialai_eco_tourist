/**
 * Loading placeholder for the shared tour card. Mirrors its photo ratio and
 * rows, so swapping one for the other shifts no layout.
 */
export default function TourCardSkeleton() {
  return (
    <div aria-hidden="true" className="flex h-full flex-col motion-safe:animate-pulse">
      <div className="aspect-[4/3] w-full rounded-photo bg-mist" />
      <div className="mt-5 h-3 w-24 rounded bg-mist" />
      <div className="mt-3 h-5 w-11/12 rounded bg-mist" />
      <div className="mt-3 h-3 w-3/4 rounded bg-mist" />
      <div className="mt-4 h-4 w-32 rounded bg-mist" />
    </div>
  )
}
