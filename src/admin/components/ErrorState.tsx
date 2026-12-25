export default function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div role="alert" className="border border-[#f1c9c2] bg-white p-6 text-center">
      <p className="text-sm text-[#7c2d12]">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-4 min-h-10 rounded-[2px] bg-[#1f7a3a] px-4 text-sm font-bold text-white hover:bg-[#15602b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f7a3a]"
      >
        Thử lại
      </button>
    </div>
  )
}
