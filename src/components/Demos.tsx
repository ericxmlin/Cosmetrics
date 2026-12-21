import { useEffect, useId, useRef, useState, type CSSProperties } from 'react'
import { Bird, CalendarDays, Check, Lightbulb, NotebookPen, Sparkles, X } from 'lucide-react'
import type content from '../content/site.json'
import '../styles/demos.css'

type DemoProps<Key extends 'whyNoteDemo' | 'courseDemo'> = {
  name: string
  copy: (typeof content)[Key]
}

const answers = [
  { key: 'missing', equation: 'x² + 9' },
  { key: 'partial', equation: 'x² + 3x + 9' },
  { key: 'correct', equation: 'x² + 6x + 9' },
] as const
type Answer = (typeof answers)[number]['key']

export function WhyNoteDemo({ name, copy }: DemoProps<'whyNoteDemo'>) {
  const [language, setLanguage] = useState<'english' | 'chinese'>('english')
  const [selected, setSelected] = useState<Answer>()
  const [reading, setReading] = useState(false)
  const timeout = useRef<number>(undefined)
  const promptId = useId()

  useEffect(() => () => window.clearTimeout(timeout.current), [])

  function submit(answer: Answer) {
    window.clearTimeout(timeout.current)
    setSelected(answer)
    setReading(true)
    timeout.current = window.setTimeout(() => setReading(false), 520)
  }

  const explanation = reading ? 'reading' : (selected ?? 'hint')
  const next = selected === 'correct' ? copy.threeDays : copy.tomorrow
  const last = selected && selected !== 'missing' ? copy.week : copy.threeDays

  return (
    <div className="product-demo why-demo">
      <div className="demo-top">
        <strong>
          <NotebookPen size={20} />
          {name}
        </strong>
        <span>{copy.sample}</span>
      </div>
      <div className="demo-content">
        <p className="why-topic">
          {copy.subject}
          <span> / </span>
          {copy.topic}
        </p>
        <p className="why-prompt" id={promptId}>
          {copy.question} <span>(x + 3)²</span>
        </p>
        <div className="why-answers" role="group" aria-labelledby={promptId}>
          {answers.map(({ key, equation }, index) => (
            <button
              key={key}
              className={key === 'correct' ? 'why-right' : 'why-wrong'}
              aria-pressed={selected === key}
              onClick={() => submit(key)}
            >
              <span aria-hidden="true">
                {selected === key && !reading ? (
                  key === 'correct' ? (
                    <Check size={14} />
                  ) : (
                    <X size={14} />
                  )
                ) : (
                  'ABC'[index]
                )}
              </span>
              {equation}
            </button>
          ))}
        </div>

        <div className="why-feedback">
          <div className="why-feedback-top">
            <strong>
              <Sparkles size={16} />
              {copy.explanation}
            </strong>
            <div className="why-lang" role="group" aria-label={copy.language}>
              {(['english', 'chinese'] as const).map((key) => (
                <button
                  key={key}
                  aria-pressed={language === key}
                  lang={key === 'english' ? 'en' : 'zh-Hans'}
                  onClick={() => setLanguage(key)}
                >
                  {copy.feedback[key].language}
                </button>
              ))}
            </div>
          </div>
          <div role="status">
            <p key={explanation + language} lang={language === 'chinese' ? 'zh-Hans' : 'en'}>
              {copy.feedback[language][explanation]}
            </p>
          </div>
        </div>

        <div className="why-plan">
          <strong>
            <CalendarDays size={16} />
            {copy.schedule}
          </strong>
          <div className="why-timeline">
            <span>{copy.today}</span>
            <i />
            <span>{next}</span>
            <i />
            <span>{last}</span>
          </div>
        </div>
      </div>
    </div>
  )
}

const currentGrade = 86
const finalWeight = 25
const completed = 100 - finalWeight
const earned = (currentGrade * completed) / 100
const maxGrade = earned + finalWeight
const minTarget = 50

export function CourseCanaryDemo({ name, copy }: DemoProps<'courseDemo'>) {
  const [target, setTarget] = useState(88)
  const targetId = useId()
  const required = Math.max(0, ((target - earned) * 100) / finalWeight)
  const suggestion =
    required > 100
      ? `${copy.impossible} ${maxGrade}%.`
      : required === 0
        ? copy.achieved
        : required > currentGrade
          ? copy.high
          : copy.low
  const progress = ((target - minTarget) / (100 - minTarget)) * 100
  const weekdays = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const

  return (
    <div className="product-demo course-demo">
      <div className="demo-top">
        <strong>
          <Bird size={22} />
          {name}
        </strong>
        <span>{copy.sample}</span>
      </div>
      <div className="demo-content">
        <div className="course-overview">
          <div className="course-ring">
            <svg viewBox="0 0 80 80" aria-hidden="true">
              <circle cx="40" cy="40" r="34" />
              <circle cx="40" cy="40" r="34" pathLength={100} strokeDasharray={`${completed} 100`} />
            </svg>
            <span>{completed}%</span>
          </div>
          <div className="course-title">
            <strong>{copy.course}</strong>
            <span>
              {completed}% {copy.progress}
            </span>
          </div>
          <div className="course-stats">
            <span>
              {copy.current}
              <strong>{currentGrade}%</strong>
            </span>
            <span>
              {copy.weight}
              <strong>{finalWeight}%</strong>
            </span>
          </div>
        </div>

        <div className="course-controls">
          <div>
            <label htmlFor={targetId}>
              {copy.target}
              <b>{target}%</b>
            </label>
            <input
              id={targetId}
              type="range"
              min={minTarget}
              max={100}
              value={target}
              aria-valuetext={`${target}%`}
              onChange={(event) => setTarget(event.currentTarget.valueAsNumber)}
              style={{ '--track': `${progress}%` } as CSSProperties}
            />
          </div>
          <output htmlFor={targetId} className={required > 100 ? 'course-over' : ''}>
            {copy.required}
            <strong>{required}%</strong>
          </output>
        </div>
        <div className="course-tip">
          <Lightbulb size={17} />
          <p role="status">{suggestion}</p>
        </div>

        <div className="course-week">
          <strong>
            <CalendarDays size={16} />
            {copy.calendar}
          </strong>
          <div className="course-days">
            {weekdays.map((key, i) => (
              <span key={key} className={key}>
                {copy.weekdays[key]}
                <b>{9 + i}</b>
              </span>
            ))}
          </div>
          <div className="course-agenda">
            <span className="wed">
              {copy.assignment} · {copy.weekdays.wed} 11
            </span>
            <span className="fri">
              {copy.quiz} · {copy.weekdays.fri} 13
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
