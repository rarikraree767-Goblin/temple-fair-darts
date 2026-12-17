interface FestivalLightsProps {
  feverMode?: boolean
}

const BULB_COLORS = [
  { bg: 'bg-rose-500', shadow: 'shadow-[0_0_14px_#f43f5e]' },
  { bg: 'bg-amber-300', shadow: 'shadow-[0_0_14px_#fcd34d]' },
  { bg: 'bg-emerald-400', shadow: 'shadow-[0_0_14px_#34d399]' },
  { bg: 'bg-sky-400', shadow: 'shadow-[0_0_14px_#38bdf8]' },
  { bg: 'bg-fuchsia-400', shadow: 'shadow-[0_0_14px_#e879f9]' },
]

export function FestivalLights({ feverMode = false }: FestivalLightsProps) {
  const count = 16
  return (
    <div
      className="relative w-full overflow-hidden py-2 select-none"
      aria-hidden="true"
    >
      <div className="absolute inset-x-0 top-2 h-0.5 bg-amber-200/40" />
      <div className="mx-auto flex max-w-5xl items-start justify-between px-2 sm:px-6">
        {Array.from({ length: count }).map((_, idx) => {
          const c = BULB_COLORS[idx % BULB_COLORS.length]
          const drop = idx % 2 === 0 ? 'mt-0.5' : 'mt-2'
          return (
            <div key={idx} className={`flex flex-col items-center ${drop}`}>
              <div className="h-1.5 w-2 rounded-t-sm bg-zinc-700" />
              <div
                className={`h-3.5 w-3.5 rounded-full sm:h-4 sm:w-4 ${c.bg} ${c.shadow} ${
                  feverMode ? 'animate-bulb-fever' : 'animate-bulb'
                }`}
                style={{
                  animationDelay: `${(idx % 5) * (feverMode ? 0.08 : 0.25)}s`,
                }}
              />
            </div>
          )
        })}
      </div>
    </div>
  )
}
