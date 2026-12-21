import site from './site.json' with { type: 'json' }

/** Check a draft against the shipped content, including all nested keys. */
function matches(value: unknown, template: unknown, checkText: boolean, key = ''): boolean {
  if (typeof template === 'string') {
    return typeof value === 'string' && (!checkText || !fieldIssue(key, value))
  }
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false
  if (!template || typeof template !== 'object') return false
  const entries = Object.entries(template)
  return (
    Object.keys(value).length === entries.length &&
    entries.every(
      ([name, field]) =>
        Object.hasOwn(value, name) &&
        matches((value as Record<string, unknown>)[name], field, checkText, name),
    )
  )
}

export function fieldIssue(key: string, text: string): string {
  if (!text.trim()) return key === 'contactUrl' && !text ? '' : '请填写此项'
  if (key === 'contactUrl' || key === 'githubUrl') {
    if (key === 'contactUrl' && /^mailto:[^\s@?]+@[^\s@?]+\.[^\s@?]+$/i.test(text)) return ''
    const hint =
      key === 'contactUrl'
        ? '请输入 https:// 链接或 mailto: 邮箱地址，留空则隐藏'
        : '请输入 https://github.com/ 下的仓库链接'
    if (!/^https:\/\/[^\s]+$/i.test(text)) return hint
    try {
      const url = new URL(text)
      if (url.username || url.password) return hint
      if (
        key === 'githubUrl' &&
        (url.origin !== 'https://github.com' || url.pathname.split('/').filter(Boolean).length < 2)
      )
        return hint
    } catch {
      return hint
    }
  }
  return ''
}

// Drafts may include temporarily blank fields while editing.
export const hasCopyStructure = (value: unknown): value is typeof site => matches(value, site, false)

export const isSiteCopy = (value: unknown): value is typeof site => matches(value, site, true)
