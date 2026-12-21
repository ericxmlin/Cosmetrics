import { useEffect, useRef, type PointerEvent } from 'react'
import { ArrowDown, ArrowRight, Pause, Play } from 'lucide-react'
import small from '../assets/field-small.webp'
import large from '../assets/field.webp'
import type { Content } from '../App'
import '../styles/hero.css'

function Orbits() {
  return (
    <svg className="orbits" viewBox="0 0 1000 1000" fill="none" aria-hidden="true">
      <g stroke="#a0a7ef" strokeWidth=".85">
        <g transform="rotate(-30 500 500)">
          <ellipse cx="500" cy="500" rx="402" ry="292" opacity=".48" />
          <ellipse cx="500" cy="500" rx="416" ry="306" strokeDasharray="1 6" opacity=".55" />
          <ellipse cx="500" cy="500" rx="285" ry="198" opacity=".29" />
          <ellipse cx="500" cy="500" rx="162" ry="103" opacity=".42" />
          <ellipse cx="500" cy="500" rx="150" ry="96" strokeDasharray="2 6" opacity=".42" />
          <ellipse cx="500" cy="500" rx="505" ry="362" strokeWidth=".65" opacity=".23" />
          {Array.from({ length: 86 }, (_, i) => {
            const a = (i / 86) * 2 * Math.PI
            const c = Math.cos(a),
              s = Math.sin(a)
            const l = i % 5 ? 4 : 10
            return (
              <line
                key={i}
                x1={500 + 402 * c}
                x2={500 + (402 + l) * c}
                y1={500 + 292 * s}
                y2={500 + (292 + l) * s}
                opacity={i % 5 ? 0.4 : 0.8}
              />
            )
          })}
        </g>
        <ellipse
          cx="500"
          cy="500"
          rx="475"
          ry="114"
          transform="rotate(-20 500 500)"
          stroke="#bfc5ff"
          opacity=".52"
        />
        <ellipse cx="500" cy="500" rx="434" ry="167" transform="rotate(-42 500 500)" opacity=".41" />
        <path d="M500 60v880 M60 500h880" opacity=".21" strokeWidth=".65" strokeDasharray="3 6" />
        <path d="M495 500h10m-5 5v-10M495 110h10m-5 5v-10M495 890h10m-5 5v-10M105 500h10m-5 5v-10M885 500h10m-5 5v-10" />
      </g>
    </svg>
  )
}

function OrbitalField({ copy, paused }: { copy: Content; paused: boolean }) {
  const sky = useRef<HTMLDivElement>(null)
  const cloud = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    if (paused) return
    const el = sky.current!,
      canvas = cloud.current!
    const parent = el.closest('section')!
    let cleanup: (() => void) | undefined,
      disposed = false
    const wide = matchMedia('(min-width: 801px)')
    let x = 0,
      y = 0,
      progress = 0
    function move(e: globalThis.PointerEvent) {
      if (e.pointerType !== 'mouse') return
      x = e.clientX / innerWidth - 0.5
      y = e.clientY / innerHeight - 0.5
      el.style.setProperty('--dx', x * 24 + 'px')
      el.style.setProperty('--dy', y * 24 + 'px')
    }
    function scroll() {
      const bounds = parent.getBoundingClientRect()
      progress = Math.min(1, Math.max(0, -bounds.top / bounds.height))
      el.style.setProperty('--scroll', String(progress))
    }
    async function syncCloud() {
      if (!wide.matches) {
        cleanup?.()
        cleanup = undefined
        return
      }
      if (!window.WebGL2RenderingContext) return
      try {
        const { mount } = await import('./particleCloud')
        if (!disposed && wide.matches && !cleanup) {
          cleanup = mount(canvas, () => ({
            x,
            y,
            progress,
            active: !!el.querySelector('.node:hover, .node:focus-visible'),
          }))
        }
      } catch {
        // The star field, orbit animation and product links work without WebGL.
      }
    }
    void syncCloud()
    wide.addEventListener('change', syncCloud)
    scroll()
    parent.addEventListener('pointermove', move)
    addEventListener('scroll', scroll, { passive: true })
    return () => {
      disposed = true
      wide.removeEventListener('change', syncCloud)
      cleanup?.()
      parent.removeEventListener('pointermove', move)
      removeEventListener('scroll', scroll)
    }
  }, [paused])

  return (
    <div className="instrument" ref={sky}>
      <div className="depth" aria-hidden="true">
        <picture>
          <source media="(max-width: 800px)" srcSet={small} />
          <img className="field" src={large} alt="" fetchPriority="high" width="2400" height="2400" />
        </picture>
        <canvas className="cloud" ref={cloud} />
        <Orbits />
        <div className="nucleus" />
        <div className="orbit-dot">
          <i />
        </div>
        <div className="orbit-dot reverse">
          <i />
        </div>
      </div>
      <a href="#whynote" className="node why">
        <i />
        <span>{copy.whyNote.name}</span>
      </a>
      <a href="#coursecanary" className="node course">
        <i />
        <span>{copy.courseCanary.name}</span>
      </a>
    </div>
  )
}

function attract(e: PointerEvent<HTMLAnchorElement>) {
  if (e.pointerType !== 'mouse') return
  const a = e.currentTarget
  const { x, y, width, height } = a.getBoundingClientRect()
  a.style.translate = (e.clientX - x - width / 2) * 0.05 + 'px ' + (e.clientY - y - height / 2) * 0.1 + 'px'
}

type HeroProps = { copy: Content; paused: boolean; toggle: () => void; reduced: boolean }

export function Hero({ copy, paused, toggle, reduced }: HeroProps) {
  const h = copy.hero
  return (
    <section className="hero" id="home" aria-labelledby="hero-title">
      <div className="sky" aria-hidden="true" />
      <OrbitalField copy={copy} paused={paused} />
      <div className="wrap intro">
        <div className="eyebrow">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M12 0C13.4 9 15 10.5 24 12 15 13.5 13.4 15 12 24 10.6 15 9 13.5 0 12 9 10.5 10.6 9 12 0" />
          </svg>
          {h.eyebrow}
        </div>
        <h1 id="hero-title">
          {h.heading}
          <br />
          {h.secondLine} <span className="spectrum">{h.highlight}</span>
        </h1>
        <p>{h.description}</p>
        <div className="actions flex flex-wrap items-center">
          <a
            href="#products"
            className="pill primary"
            onPointerMove={paused ? undefined : attract}
            onPointerLeave={(e) => (e.currentTarget.style.translate = '')}
          >
            {h.primary}
            <ArrowRight size={19} />
          </a>
          <a href="#about" className="pill secondary">
            {h.secondary}
            <ArrowDown size={17} />
          </a>
        </div>
      </div>
      <div className="wrap figure-footer flex justify-between items-center">
        <a className="scroll-note inline-flex items-center" href="#about">
          <ArrowDown size={17} />
          {h.scroll}
        </a>
        <div className="figure-name flex items-center">
          <span>{h.figureNumber}</span>
          <i />
          {h.figure}
          {!reduced && (
            <button
              type="button"
              aria-label={paused ? h.play : h.pause}
              title={paused ? h.play : h.pause}
              onClick={toggle}
            >
              {paused ? <Play size={15} fill="currentColor" /> : <Pause size={15} fill="currentColor" />}
            </button>
          )}
        </div>
      </div>
    </section>
  )
}
