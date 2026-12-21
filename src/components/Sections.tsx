import { useRef, type ReactNode } from 'react'
import { motion, useInView, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { Bird, Check, NotebookPen } from 'lucide-react'
import { WhyNoteDemo, CourseCanaryDemo } from './Demos'
import type { Content } from '../App'

function Reveal({ children, className }: { children: ReactNode; className?: string }) {
  const reduced = useReducedMotion()
  return (
    <motion.div
      className={className}
      initial={reduced ? false : { y: 25, opacity: 0.1 }}
      whileInView={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.78, ease: [0.2, 0.7, 0.16, 1] }}
      viewport={{ once: true, margin: '0px 0px 30px 0px' }}
    >
      {children}
    </motion.div>
  )
}
function Label({ n, text }: { n: string; text: string }) {
  return (
    <div className="section-label">
      <span>{n}</span> / {text}
    </div>
  )
}

function Diagram({ mode }: { mode: number }) {
  return (
    <svg aria-hidden="true" className="diagram" viewBox="0 0 100 100" fill="none">
      <g stroke="currentColor" strokeWidth=".95">
        {Array.from({ length: mode === 1 ? 8 : 6 }, (_, i) =>
          mode === 0 ? (
            <circle key={i} cx={35 + i * 6} cy={50} r={24} />
          ) : mode === 1 ? (
            <ellipse key={i} cx={50} cy={50} rx={16} ry={39} transform={'rotate(' + i * 22.5 + ' 50 50)'} />
          ) : (
            <ellipse key={i} cx={50} cy={28 + i * 9} rx={35} ry={14} transform="rotate(-25 50 50)" />
          ),
        )}
      </g>
    </svg>
  )
}

export function About({ copy }: { copy: Content['about'] }) {
  return (
    <section id="about" className="chapter wrap">
      <Label n="01" text={copy.label} />
      <Reveal className="story grid">
        <h2>
          {copy.heading}
          <br />
          <span>{copy.secondLine}</span>
        </h2>
        <div>
          <p>{copy.intro}</p>
          <p>{copy.description}</p>
        </div>
      </Reveal>
      <div className="principles">
        {[
          [copy.human, copy.humanText],
          [copy.practical, copy.practicalText],
          [copy.explore, copy.exploreText],
        ].map(([title, detail], i) => (
          <Reveal key={i} className="principle">
            <Diagram mode={i} />
            <h3>{title}</h3>
            <p>{detail}</p>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

function ProductCopy({ product, second }: { product: Content['whyNote']; second: boolean }) {
  return (
    <div className="product-copy">
      <h3 className="inline-flex items-center gap-3">
        {second ? <Bird size={27} /> : <NotebookPen size={25} />}
        {product.name}
      </h3>
      <h4>{product.heading}</h4>
      <p>{product.description}</p>
      <ul>
        {[product.feature1, product.feature2, product.feature3].map((text, i) => (
          <li className="flex items-start gap-3" key={i}>
            <Check size={17} />
            {text}
          </li>
        ))}
      </ul>
    </div>
  )
}

export function Products({ copy }: { copy: Content }) {
  return (
    <section id="products" className="chapter">
      <div className="wrap">
        <Label n="02" text={copy.products.label} />
        <Reveal>
          <h2>
            {copy.products.heading}
            <br />
            <span>{copy.products.secondLine}</span>
          </h2>
        </Reveal>
        <article id="whynote">
          <Reveal className="product-layout">
            <ProductCopy product={copy.whyNote} second={false} />
            <WhyNoteDemo name={copy.whyNote.name} copy={copy.whyNoteDemo} />
          </Reveal>
        </article>
        <article id="coursecanary">
          <Reveal className="product-layout">
            <ProductCopy product={copy.courseCanary} second />
            <CourseCanaryDemo name={copy.courseCanary.name} copy={copy.courseDemo} />
          </Reveal>
        </article>
      </div>
    </section>
  )
}

const constellation = Array.from({ length: 55 }, (_, i) => {
  const a = i * 2.4
  const radius = 0.63 + (0.37 * (i % 9)) / 8
  return [600 + Math.sin(a) * 640 * radius, 320 + Math.cos(a) * 408 * radius]
})
export function Vision({ copy, paused }: { copy: Content['vision']; paused: boolean }) {
  const section = useRef<HTMLElement>(null)
  const visible = useInView(section)
  const { scrollYProgress } = useScroll({ target: section, offset: ['start end', 'center center'] })
  const pathLength = useTransform(scrollYProgress, [0.2, 0.95], [0, 1])
  const scale = useTransform(scrollYProgress, [0, 1], [1.5, 1])
  return (
    <section id="vision" ref={section} data-visible={visible}>
      <div className="sky" aria-hidden="true" />
      <motion.svg
        className="constellation"
        viewBox="0 0 1200 640"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
        style={{ scale: paused ? 1 : scale }}
      >
        {constellation.map(([x, y], i) => {
          const [x2, y2] = constellation[(i + 13) % constellation.length]
          return (
            <g key={i}>
              <motion.path
                d={`M${x} ${y}L${x2} ${y2}`}
                stroke="#adbeff"
                strokeWidth=".65"
                opacity=".4"
                style={{ pathLength: paused ? 1 : pathLength }}
              />
              <circle cx={x} cy={y} r={i % 4 ? 1.6 : 3} fill="#d6e5ff" />
            </g>
          )
        })}
      </motion.svg>
      <div className="wrap">
        <Label n="03" text={copy.label} />
        <Reveal>
          <h2>
            {copy.heading}
            <br />
            <span className="spectrum">{copy.secondLine}</span>
          </h2>
          <p>{copy.description}</p>
        </Reveal>
      </div>
    </section>
  )
}
