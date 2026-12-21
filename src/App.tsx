import { useEffect, useLayoutEffect, useState } from 'react'
import { MotionConfig, useReducedMotion } from 'motion/react'
import { Footer, Navigation } from './components/Navigation'
import { Hero } from './components/Hero'
import { About, Products, Vision } from './components/Sections'
import site from './content/site.json'
import { isSiteCopy } from './content/validation'

export type Content = typeof site

function usePageCopy() {
  const [copy, setCopy] = useState(site)
  useLayoutEffect(() => {
    if (window.parent === window) return
    function preview(e: MessageEvent) {
      if (e.origin !== location.origin || e.source !== window.parent) return
      if (e.data?.type === 'cosmetrics:preview' && isSiteCopy(e.data.copy)) setCopy(e.data.copy)
    }
    window.addEventListener('message', preview)
    window.parent.postMessage({ type: 'cosmetrics:ready' }, location.origin)
    return () => window.removeEventListener('message', preview)
  }, [])
  useEffect(() => {
    document.title = copy.site.title
  }, [copy.site.title])
  return copy
}

export default function App() {
  const copy = usePageCopy()
  const reduced = !!useReducedMotion()
  const [stopped, setStopped] = useState(false)
  const paused = reduced || stopped
  useLayoutEffect(() => {
    // Browsers can resolve an initial fragment before React has mounted.
    const id = location.hash.slice(1)
    if (id) document.getElementById(id)?.scrollIntoView({ behavior: 'instant' })
  }, [])
  return (
    <MotionConfig reducedMotion={paused ? 'always' : 'never'}>
      <div className="page" data-paused={paused}>
        <a href="#main" className="skip">
          {copy.navigation.skip}
        </a>
        <Navigation copy={copy} />
        <main id="main">
          <Hero copy={copy} paused={paused} reduced={reduced} toggle={() => setStopped(!stopped)} />
          <About copy={copy.about} />
          <Products copy={copy} />
          <Vision copy={copy.vision} paused={paused} />
        </main>
        <Footer copy={copy} />
      </div>
    </MotionConfig>
  )
}
