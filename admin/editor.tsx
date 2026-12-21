import { useCallback, useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  ArrowUpRight,
  Check,
  Copy,
  Download,
  Monitor,
  PenLine,
  RotateCcw,
  Smartphone,
  Undo2,
  Upload,
  X,
} from 'lucide-react'
import '@fontsource-variable/geist'
import './editor.css'
import site from '../src/content/site.json'
import { fieldIssue, hasCopyStructure, isSiteCopy } from '../src/content/validation'

const editUrl = 'https://github.com/ericxmlin/Cosmetrics/edit/main/src/content/site.json'
const storageKey = 'cosmetrics:editor:site.json'
const source = JSON.stringify(site)
type Content = typeof site
type Section = keyof Content

const sections: Record<Section, [string, string]> = {
  hero: ['首页首屏', 'home'],
  about: ['关于我们', 'about'],
  products: ['产品总览', 'products'],
  whyNote: ['WhyNote 介绍', 'whynote'],
  whyNoteDemo: ['WhyNote 互动演示', 'whynote'],
  courseCanary: ['CourseCanary 介绍', 'coursecanary'],
  courseDemo: ['CourseCanary 互动演示', 'coursecanary'],
  vision: ['愿景', 'vision'],
  footer: ['页脚', 'footer'],
  navigation: ['顶部导航', 'home'],
  site: ['品牌、搜索与链接', 'home'],
}

const labels: Record<string, string> = {
  name: '名称',
  title: '网页标题',
  description: '简介',
  githubUrl: 'GitHub 仓库网址',
  contactUrl: '联系链接（可选）',
  home: '主页',
  about: '关于我们',
  products: '产品',
  vision: '愿景',
  contact: '联系方式',
  github: 'GitHub 按钮',
  open: '打开菜单',
  close: '关闭菜单',
  skip: '跳到正文',
  eyebrow: '标题上方的小字',
  heading: '主标题',
  secondLine: '标题第二行',
  highlight: '高亮文字',
  primary: '主按钮',
  secondary: '次按钮',
  scroll: '滚动提示',
  figureNumber: '图号',
  figure: '图注',
  pause: '暂停动画',
  play: '继续动画',
  label: '章节名',
  intro: '引言',
  human: '理念一',
  humanText: '理念一说明',
  practical: '理念二',
  practicalText: '理念二说明',
  explore: '理念三',
  exploreText: '理念三说明',
  feature1: '特点一',
  feature2: '特点二',
  feature3: '特点三',
  back: '返回顶部',
  copyright: '版权声明',
  sample: '示例标签',
  subject: '科目',
  topic: '主题',
  question: '题目要求',
  explanation: '解析标题',
  language: '语言',
  feedback: '答题反馈',
  english: '英文',
  chinese: '中文',
  hint: '答题提示',
  reading: '识别提示',
  missing: '漏项反馈',
  partial: '部分正确反馈',
  correct: '正确反馈',
  schedule: '复习计划',
  today: '今天',
  tomorrow: '明天',
  threeDays: '三天后',
  week: '一周后',
  course: '课程名称',
  progress: '进度',
  current: '当前成绩',
  weight: '期末权重',
  target: '目标成绩',
  required: '所需成绩',
  achieved: '已达标提示',
  low: '低分目标建议',
  high: '高分目标建议',
  impossible: '超出上限提示',
  calendar: '日历月份',
  weekdays: '日历',
  mon: '周一',
  tue: '周二',
  wed: '周三',
  thu: '周四',
  fri: '周五',
  sat: '周六',
  sun: '周日',
  assignment: '作业',
  quiz: '测验',
}

function fieldsOf(group: object, prefix: string[] = []): string[][] {
  return Object.entries(group).flatMap(([name, child]) => {
    const path = [...prefix, name]
    return typeof child === 'string' ? [path] : fieldsOf(child, path)
  })
}

const fields = fieldsOf(site).map(([section, ...path]) => ({
  section: section as Section,
  path,
  key: path[path.length - 1],
  label: path.map((k) => labels[k] ?? k.replace(/([A-Z])/g, ' $1')).join(' · '),
  id: [section, ...path].join('-'),
}))
type Field = (typeof fields)[number]

function container(copy: Content, field: Field) {
  return field.path
    .slice(0, -1)
    .reduce<object>((obj, name) => (obj as Record<string, object>)[name], copy[field.section]) as Record<
    string,
    string
  >
}

function readDraft(): Content {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? 'null')
    if (saved && hasCopyStructure(saved.copy)) {
      if (
        saved.base === source ||
        JSON.stringify(saved.copy) === source ||
        confirm('官网文案已更新。继续使用本机旧草稿吗？取消将放弃草稿，载入新版。')
      )
        return saved.copy
    }
  } catch {
    /* Storage may be disabled. The editor still supports import and export. */
  }
  return site
}

function Preview({ copy, anchor, phone }: { copy: Content; anchor: string; phone: boolean }) {
  const viewport = useRef<HTMLDivElement>(null)
  const frame = useRef<HTMLIFrameElement>(null)
  const [size, setSize] = useState({ width: 1, height: 1 })
  const width = phone ? 390 : 1366
  const height = phone ? 844 : 840
  const scale = Math.min(size.width / width, size.height / height, phone ? 1 : 1.2)

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect
      if (width && height) setSize({ width, height })
    })
    observer.observe(viewport.current!)
    return () => observer.disconnect()
  }, [])

  const send = useCallback(() => {
    if (isSiteCopy(copy))
      frame.current?.contentWindow?.postMessage({ type: 'cosmetrics:preview', copy }, location.origin)
  }, [copy])
  useEffect(() => {
    // The iframe may finish loading before React registers its message listener.
    function ready(event: MessageEvent) {
      if (
        event.origin === location.origin &&
        event.source === frame.current?.contentWindow &&
        event.data?.type === 'cosmetrics:ready'
      )
        send()
    }
    window.addEventListener('message', ready)
    send()
    return () => window.removeEventListener('message', ready)
  }, [send])
  return (
    <div className="preview" ref={viewport}>
      <div className="frame" style={{ width: width * scale, height: height * scale }}>
        <iframe
          ref={frame}
          title="网站实时预览"
          width={width}
          height={height}
          style={{ transform: 'scale(' + scale + ')' }}
          src={'../#' + anchor}
          onLoad={send}
        />
      </div>
    </div>
  )
}

function Publish({ text }: { text: string }) {
  const [status, setStatus] = useState<'ready' | 'copied' | 'manual'>('ready')
  const dialog = useRef<HTMLDialogElement>(null)
  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      setStatus('copied')
    } catch {
      setStatus('manual')
    }
  }
  return (
    <>
      <button
        className="primary"
        onClick={() => {
          setStatus('ready')
          dialog.current?.showModal()
        }}
      >
        准备发布 <ArrowUpRight />
      </button>
      <dialog ref={dialog} aria-labelledby="publish-heading">
        <button className="icon close" aria-label="关闭" onClick={() => dialog.current?.close()}>
          <X />
        </button>
        <h2 id="publish-heading">发布网站文案</h2>
        <p>草稿只保存在当前浏览器中。发布需要 GitHub 仓库的写入权限。</p>
        <ol>
          <li>
            <button onClick={copy} aria-live="polite">
              {status === 'copied' ? (
                <>
                  <Check /> 已复制
                </>
              ) : (
                <>
                  <Copy /> 复制全部文案
                </>
              )}
            </button>
            {status === 'manual' && (
              <label>
                请手动全选并复制以下内容
                <textarea readOnly value={text} rows={4} onFocus={(e) => e.target.select()} />
              </label>
            )}
          </li>
          <li>
            <a href={editUrl} target="_blank" rel="noopener noreferrer">
              在 GitHub 编辑 site.json <ArrowUpRight />
            </a>
            <p>确认文件没有其他人的新改动。选中编辑框内的全部内容，粘贴替换。</p>
          </li>
          <li>
            点击 <b>Commit changes</b>。更改合入 main 分支并完成部署后，刷新官网检查结果。
          </li>
        </ol>
      </dialog>
    </>
  )
}

function Editor() {
  const [draft, setDraft] = useState(readDraft)
  const [section, setSection] = useState<Section>('hero')
  const [storageError, setStorageError] = useState(false)
  const [phone, setPhone] = useState(false)
  const [showPreview, setShowPreview] = useState(false)
  const fileInput = useRef<HTMLInputElement>(null)
  const changed = new Set(
    fields
      .filter((field) => container(draft, field)[field.key] !== container(site, field)[field.key])
      .map((field) => field.section),
  )
  const dirty = changed.size > 0
  const issue = fields.find((field) => fieldIssue(field.key, container(draft, field)[field.key]))
  const text = JSON.stringify(draft, null, 2) + '\n'

  useEffect(() => {
    try {
      if (dirty) localStorage.setItem(storageKey, JSON.stringify({ base: source, copy: draft }))
      else localStorage.removeItem(storageKey)
      setStorageError(false)
    } catch {
      setStorageError(true)
    }
  }, [draft, dirty])

  function update(field: Field, value: string) {
    const next = structuredClone(draft)
    container(next, field)[field.key] = value
    setDraft(next)
  }

  async function loadFile(file: File) {
    try {
      if (file.size > 1_000_000) throw new Error()
      const next = JSON.parse(await file.text())
      if (!isSiteCopy(next)) throw new Error()
      if (!dirty || confirm('用导入的文件替换当前草稿？')) setDraft(next)
    } catch {
      alert('无法导入。请使用完整的 site.json 文件，检查所有字段和链接。现有文案已保留。')
    }
  }

  function download() {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }))
    a.download = 'site.json'
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  }

  return (
    <>
      <header>
        <h1>
          <img src="../favicon.svg" alt="" />
          <span>Cosmetrics</span> 文案编辑器
        </h1>
        <div className="actions">
          <input
            hidden
            ref={fileInput}
            type="file"
            accept=".json,application/json"
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (file) void loadFile(file)
              e.target.value = ''
            }}
          />
          <button aria-label="导入文案" title="导入 site.json" onClick={() => fileInput.current?.click()}>
            <Upload />
            <span>导入</span>
          </button>
          <button aria-label="下载文案" title="下载 site.json" disabled={!!issue} onClick={download}>
            <Download />
            <span>下载</span>
          </button>
          {issue ? <button disabled>准备发布</button> : <Publish text={text} />}
        </div>
      </header>

      <main data-preview={showPreview}>
        <div className="toolbar">
          <select
            aria-label="选择编辑区域"
            value={section}
            onChange={(e) => setSection(e.target.value as Section)}
          >
            {Object.entries(sections).map(([id, [label]]) => (
              <option key={id} value={id}>
                {label}
                {changed.has(id as Section) ? ' · 已修改' : ''}
              </option>
            ))}
          </select>
          <div className="modes">
            <span>实时预览</span>
            <button
              className="icon edit"
              aria-label="编辑文案"
              aria-pressed={!showPreview}
              onClick={() => setShowPreview(false)}
            >
              <PenLine />
            </button>
            <button
              className="icon desktop"
              aria-label="桌面预览"
              title="桌面预览"
              aria-pressed={!phone}
              onClick={() => {
                setPhone(false)
                setShowPreview(true)
              }}
            >
              <Monitor />
            </button>
            <button
              className="icon mobile"
              aria-label="手机预览"
              title="手机预览"
              aria-pressed={phone}
              onClick={() => {
                setPhone(true)
                setShowPreview(true)
              }}
            >
              <Smartphone />
            </button>
          </div>
        </div>

        <aside>
          <div className="fields" key={section}>
            {fields
              .filter((field) => field.section === section)
              .map((field) => {
                const { key, id, label } = field
                const value = container(draft, field)[key]
                const original = container(site, field)[key]
                const error = fieldIssue(key, value)
                return (
                  <div key={id}>
                    <div className="field-heading">
                      <label htmlFor={id}>{label}</label>
                      {value !== original && (
                        <button
                          className="icon undo"
                          aria-label={'还原' + label}
                          title="还原此项"
                          onClick={() => update(field, original)}
                        >
                          <Undo2 />
                        </button>
                      )}
                    </div>
                    <textarea
                      id={id}
                      rows={Math.min(6, Math.ceil(original.length / 40) || 1)}
                      value={value}
                      placeholder={key === 'contactUrl' ? 'https:// 或 mailto:，留空隐藏' : undefined}
                      aria-invalid={!!error}
                      aria-describedby={error ? id + '-error' : undefined}
                      onChange={(e) => update(field, e.target.value)}
                    />
                    {error && <small id={id + '-error'}>{error}</small>}
                  </div>
                )
              })}
          </div>
          {issue && (
            <button
              className="error"
              onClick={() => {
                setSection(issue.section)
                requestAnimationFrame(() => document.getElementById(issue.id)?.focus())
              }}
            >
              预览已暂停，请检查{sections[issue.section][0]}的{issue.label}
            </button>
          )}
          <div className="status">
            <span role="status">
              {storageError ? '无法保存，请下载备份' : dirty ? '草稿已保存在本机' : '当前网站文案'}
            </span>
            <button
              disabled={!dirty}
              onClick={() => {
                if (confirm('放弃所有本机修改，恢复当前网站文案？')) setDraft(site)
              }}
            >
              <RotateCcw />
              全部还原
            </button>
          </div>
        </aside>
        <Preview copy={draft} anchor={sections[section][1]} phone={phone} />
      </main>
    </>
  )
}

createRoot(document.getElementById('editor')!).render(<Editor />)
