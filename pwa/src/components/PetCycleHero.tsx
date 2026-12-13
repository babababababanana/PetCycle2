interface PetCycleHeroProps {
  onOpenDemo: () => void
}

export default function PetCycleHero({ onOpenDemo }: PetCycleHeroProps) {
  return (
    <section
      id="top"
      className="relative flex min-h-[560px] w-full items-center overflow-hidden bg-slate-950 sm:min-h-[620px] lg:min-h-[680px]"
    >
      <img
        src="/images/hero.jpg"
        alt="A recyclable bottle being placed into a recycling machine"
        className="absolute inset-0 h-full w-full object-cover object-center"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-emerald-950/90 via-slate-950/75 to-slate-900/35" />
      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="mb-4 text-xs font-bold uppercase tracking-[0.18em] text-emerald-200">
            Recycle for a kinder community
          </p>
          <h1 className="text-4xl leading-tight font-extrabold text-white sm:text-5xl lg:text-6xl">
            Real Change Begins With A Bottle
          </h1>
          <p className="mt-5 max-w-xl text-sm leading-relaxed text-emerald-50/90 sm:text-base lg:text-lg">
            Turn everyday recycling into support for community animals. PetCycle
            connects responsible waste collection with food dispensing for pets
            in need.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onOpenDemo}
              className="rounded-lg bg-[#A32801] px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-black/20 transition hover:-translate-y-0.5 hover:bg-[#882100]"
            >
              Try the Machine Demo
            </button>
            <a
              href="#features"
              className="rounded-lg border border-white/60 px-6 py-3 text-sm font-semibold text-white no-underline transition hover:bg-white/10"
            >
              See How It Works
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
