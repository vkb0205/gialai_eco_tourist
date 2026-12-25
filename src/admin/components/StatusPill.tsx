const TONES = {
  blue: "bg-[#e3ecfb] text-[#1d4ed8]",
  amber: "bg-[#fff1c2] text-[#7a4b00]",
  teal: "bg-[#dff3f2] text-[#0f5f66]",
  gray: "bg-[#eceeed] text-[#4b5650]",
  red: "bg-[#fde4e1] text-[#b42318]",
} as const

export type PillTone = keyof typeof TONES

export default function StatusPill({ label, tone }: { label: string; tone: PillTone }) {
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${TONES[tone]}`}>
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      {label}
    </span>
  )
}
