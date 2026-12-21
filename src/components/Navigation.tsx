import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, ArrowUp, Menu, X } from 'lucide-react'
import { Logo } from './Logo'
import type { Content } from '../App'

const sections = ['home', 'about', 'products', 'vision'] as const

function Links({ copy, current }: { copy: Content; current?: string }) {
  return (
    <>
      {sections.map((id) => (
        <a key={id} href={'#' + id} aria-current={current === id ? 'location' : undefined}>
          {copy.navigation[id]}
        </a>
      ))}
      {copy.site.contactUrl && <a href={copy.site.contactUrl}>{copy.navigation.contact}</a>}
    </>
  )
}

function GitHub({ copy }: { copy: Content }) {
  return (
    <a
      className="repository inline-flex items-center"
      href={copy.site.githubUrl}
      target="_blank"
      rel="noopener noreferrer"
    >
      <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
        <path d="M12 .7a11.6 11.6 0 0 0-3.67 22.61c.58.11.79-.25.79-.56v-2.16c-3.23.7-3.91-1.37-3.91-1.37-.53-1.34-1.29-1.7-1.29-1.7-1.05-.72.08-.71.08-.71 1.17.08 1.79 1.2 1.79 1.2 1.04 1.78 2.72 1.27 3.39.97.11-.75.41-1.27.74-1.56-2.58-.29-5.29-1.29-5.29-5.73 0-1.27.45-2.3 1.2-3.11-.12-.3-.52-1.48.11-3.07 0 0 .98-.31 3.2 1.19a11.15 11.15 0 0 1 5.82 0c2.22-1.51 3.19-1.19 3.19-1.19.64 1.59.24 2.77.12 3.07a4.49 4.49 0 0 1 1.19 3.11c0 4.45-2.71 5.43-5.3 5.72.42.36.79 1.07.79 2.16v3.18c0 .31.21.68.8.56A11.6 11.6 0 0 0 12 .7Z" />
      </svg>
      {copy.navigation.github}
      <ArrowUpRight size={16} />
    </a>
  )
}

export function Navigation({ copy }: { copy: Content }) {
  const [current, setCurrent] = useState('home')
  const [open, setOpen] = useState(false)
  const toggle = useRef<HTMLButtonElement>(null)
  const header = useRef<HTMLElement>(null)
  useEffect(() => {
    const nodes = sections.map((id) => document.getElementById(id)!)
    function update() {
      const active = nodes.filter((node) => node.getBoundingClientRect().top < window.innerHeight * 0.35)
      setCurrent(active.at(-1)?.id || 'home')
      header.current?.classList.toggle('solid', scrollY > 30)
    }
    update()
    addEventListener('scroll', update, { passive: true })
    addEventListener('resize', update)
    return () => {
      removeEventListener('scroll', update)
      removeEventListener('resize', update)
    }
  }, [])
  useEffect(() => {
    if (!open) return
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setOpen(false)
        toggle.current?.focus()
      }
    }
    function dismiss(e: Event) {
      if (!header.current?.contains(e.target as Node)) setOpen(false)
    }
    addEventListener('keydown', onKey)
    addEventListener('pointerdown', dismiss)
    addEventListener('focusin', dismiss)
    return () => {
      removeEventListener('keydown', onKey)
      removeEventListener('pointerdown', dismiss)
      removeEventListener('focusin', dismiss)
    }
  }, [open])
  return (
    <header
      ref={header}
      data-open={open}
      onClick={(e) => {
        if ((e.target as Element).closest('a')) setOpen(false)
      }}
    >
      <div className="wrap header-inner">
        <Logo name={copy.site.name} />
        <button
          className="menu-toggle"
          aria-expanded={open}
          aria-controls="nav"
          ref={toggle}
          aria-label={open ? copy.navigation.close : copy.navigation.open}
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
        <nav id="nav">
          <Links copy={copy} current={current} />
        </nav>
        <GitHub copy={copy} />
      </div>
    </header>
  )
}

export function Footer({ copy }: { copy: Content }) {
  return (
    <footer id="footer">
      <div className="wrap">
        <div className="closing flex justify-between items-center flex-wrap gap-6">
          <h2>{copy.footer.heading}</h2>
          {copy.site.contactUrl && (
            <a className="pill primary" href={copy.site.contactUrl}>
              {copy.navigation.contact}
              <ArrowUpRight size={19} />
            </a>
          )}
        </div>
        <div className="foot-links flex flex-wrap items-center justify-between gap-8">
          <Logo name={copy.site.name} />
          <nav>
            <Links copy={copy} />
          </nav>
          <GitHub copy={copy} />
        </div>
        <div className="copyright flex justify-between items-center gap-6">
          <span>
            © {new Date().getFullYear()} {copy.site.name}. {copy.footer.copyright}
          </span>
          <a className="inline-flex items-center gap-2" href="#home">
            {copy.footer.back} <ArrowUp size={16} />
          </a>
        </div>
      </div>
    </footer>
  )
}
