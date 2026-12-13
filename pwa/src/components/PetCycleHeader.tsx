import { useState } from 'react'
import { Menu, X } from 'lucide-react'

interface PetCycleHeaderProps {
  onOpenDemo: () => void
}

const navigation = [
  { label: 'How It Works', href: '#features' },
  { label: 'About Us', href: '#mission' },
  { label: 'Features', href: '#features' },
  { label: 'Support', href: '#support' },
]

export default function PetCycleHeader({ onOpenDemo }: PetCycleHeaderProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  const closeMenu = () => setIsMenuOpen(false)

  return (
    <header className="sticky top-0 z-40 border-b border-slate-100 bg-white/95 backdrop-blur-md">
      <div className="mx-auto w-full max-w-[1536px] px-4 sm:px-8 lg:px-14">
        <div className="flex h-[76px] items-center justify-between">
          <a
            href="#top"
            className="flex shrink-0 items-center gap-2.5 no-underline"
          >
            <img
              src="/images/petcycle-logo-512.png"
              alt="PetCycle paw logo"
              className="h-11 w-11 object-contain"
            />
            <span className="font-atma text-[30px] font-bold leading-none text-[#143b2f]">
              PetCycle
            </span>
          </a>

          <nav
            className="hidden items-center gap-8 md:flex"
            aria-label="Main navigation"
          >
            {navigation.map((item) => (
              <a
                key={item.label}
                href={item.href}
                className="text-sm text-slate-700 no-underline transition-colors hover:text-[#143b2f]"
              >
                {item.label}
              </a>
            ))}
            <button
              type="button"
              onClick={onOpenDemo}
              className="rounded-lg bg-[#A32801] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#882100]"
            >
              Try the Demo
            </button>
          </nav>

          <div className="flex items-center gap-2 md:hidden">
            <button
              type="button"
              onClick={onOpenDemo}
              className="rounded-lg bg-[#A32801] px-3.5 py-2 text-xs font-semibold text-white"
            >
              Try Demo
            </button>
            <button
              type="button"
              onClick={() => setIsMenuOpen((open) => !open)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100"
              aria-label={
                isMenuOpen ? 'Close navigation menu' : 'Open navigation menu'
              }
              aria-expanded={isMenuOpen}
            >
              {isMenuOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>

        {isMenuOpen && (
          <nav
            className="flex flex-col gap-1 border-t border-slate-100 py-3 md:hidden"
            aria-label="Mobile navigation"
          >
            {navigation.map((item) => (
              <a
                key={item.label}
                href={item.href}
                onClick={closeMenu}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 no-underline hover:bg-slate-50"
              >
                {item.label}
              </a>
            ))}
          </nav>
        )}
      </div>
    </header>
  )
}
