import { Mail } from 'lucide-react'

export default function PetCycleFooter() {
  return (
    <footer
      id="support"
      className="border-t border-white/10 py-14 text-white sm:py-16"
      style={{
        background:
          'linear-gradient(90deg, #02241E 0%, #140903 50%, #5A1601 100%)',
      }}
    >
      <div className="mx-auto flex max-w-7xl flex-col items-center px-4 text-center sm:px-6 lg:px-8">
        <div className="mb-4 flex items-center gap-2.5">
          <img
            src="/images/petcycle-logo-512.png"
            alt="PetCycle paw logo"
            className="h-14 w-14 object-contain"
          />
          <span className="font-atma text-4xl font-bold leading-none text-white">
            PetCycle
          </span>
        </div>
        <p className="mb-6 max-w-lg text-xs leading-relaxed text-amber-100/80 sm:text-sm">
          An IoT-enabled reward-based recycling system for urban waste
          management and pet treat dispensing.
        </p>
        <a
          href="mailto:contact@petcycle.io"
          aria-label="Email PetCycle"
          className="mb-8 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white no-underline transition hover:bg-white/20"
        >
          <Mail className="h-5 w-5" />
        </a>
        <div className="mb-5 h-px w-full max-w-2xl bg-white/15" />
        <p className="m-0 text-xs text-amber-100/60">
          &copy; 2026 PetCycle. All rights reserved.
        </p>
      </div>
    </footer>
  )
}
