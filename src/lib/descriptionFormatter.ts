const CSS_AT_RULE_PATTERN = /@(layer|media|keyframes)\b/gi

const CSS_SELECTOR_MARKER_PATTERN =
  /\.[a-zA-Z_-][\w-]*|#[a-zA-Z_-][\w-]*|:(?:where|is|not|has|root|host|before|after|hover|focus|active|visited|first-child|last-child|nth-child|only-child|empty|checked|disabled)\b|\[[a-zA-Z_-][\w-]*(?:[~|^$*]?=[^\]]*)?\]/

const CSS_DECLARATION_PATTERN = /^[a-zA-Z-*_][a-zA-Z0-9-*_]*\s*:[^;{}]+$/

const HTML_TAG_NAMES = new Set([
  'html',
  'body',
  'div',
  'span',
  'p',
  'a',
  'ul',
  'ol',
  'li',
  'dl',
  'dt',
  'dd',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'table',
  'thead',
  'tbody',
  'tfoot',
  'tr',
  'th',
  'td',
  'section',
  'article',
  'header',
  'footer',
  'main',
  'nav',
  'aside',
  'form',
  'input',
  'button',
  'textarea',
  'select',
  'option',
  'label',
  'img',
  'svg',
  'path',
  'strong',
  'em',
  'b',
  'i',
  'u',
  's',
  'small',
  'sup',
  'sub',
  'br',
  'hr',
  'pre',
  'code',
  'blockquote',
  'figure',
  'figcaption',
  'iframe',
  'video',
  'audio',
  'source',
  'fieldset',
  'legend',
])

function findMatchingCloseBrace(input: string, openBraceIndex: number): number {
  let depth = 0
  let i = openBraceIndex
  let inComment = false
  let quoteChar: '"' | "'" | null = null

  while (i < input.length) {
    const ch = input[i]
    const next = input[i + 1]

    if (inComment) {
      if (ch === '*' && next === '/') {
        inComment = false
        i += 2
        continue
      }
      i += 1
      continue
    }

    if (quoteChar) {
      if (ch === '\\') {
        i += 2
        continue
      }
      if (ch === quoteChar) {
        quoteChar = null
      }
      i += 1
      continue
    }

    if (ch === '/' && next === '*') {
      inComment = true
      i += 2
      continue
    }

    if (ch === '"' || ch === "'") {
      quoteChar = ch
      i += 1
      continue
    }

    if (ch === '{') {
      depth += 1
    } else if (ch === '}') {
      depth -= 1
      if (depth === 0) {
        return i
      }
    }

    i += 1
  }

  return -1
}

/**
 * Strips leaked CSS `<style>` tags and balanced at-rule blocks
 * (such as `@layer htmlContent { ... }`) from raw job descriptions
 * for display only. Never mutates persisted data.
 */
function stripBalancedAtRuleBlocks(input: string): string {
  let result = ''
  let cursor = 0

  while (cursor < input.length) {
    CSS_AT_RULE_PATTERN.lastIndex = cursor
    const match = CSS_AT_RULE_PATTERN.exec(input)

    if (!match) {
      result += input.slice(cursor)
      break
    }

    const startIndex = match.index
    const openBraceIndex = input.indexOf('{', CSS_AT_RULE_PATTERN.lastIndex)

    // No opening brace after the at-rule — keep text intact
    if (openBraceIndex === -1) {
      result += input.slice(cursor)
      break
    }

    // Only strip when the header between @rule and '{' looks like CSS (no blank-line break)
    const header = input.slice(CSS_AT_RULE_PATTERN.lastIndex, openBraceIndex)
    if (/\n\s*\n/.test(header)) {
      result += input.slice(cursor, openBraceIndex + 1)
      cursor = openBraceIndex + 1
      continue
    }

    const closingIndex = findMatchingCloseBrace(input, openBraceIndex)

    // Unbalanced braces — preserve remainder so real job text is never truncated
    if (closingIndex === -1) {
      result += input.slice(cursor)
      break
    }

    result += input.slice(cursor, startIndex)
    cursor = closingIndex + 1
  }

  return result
}

function splitTopLevelCommas(selectorList: string): string[] {
  const parts: string[] = []
  let current = ''
  let parenDepth = 0
  let bracketDepth = 0

  for (const ch of selectorList) {
    if (ch === '(') parenDepth += 1
    else if (ch === ')') parenDepth = Math.max(0, parenDepth - 1)
    else if (ch === '[') bracketDepth += 1
    else if (ch === ']') bracketDepth = Math.max(0, bracketDepth - 1)

    if (ch === ',' && parenDepth === 0 && bracketDepth === 0) {
      parts.push(current)
      current = ''
    } else {
      current += ch
    }
  }

  parts.push(current)
  return parts
}

function isValidCssSimpleToken(token: string): boolean {
  const trimmed = token.trim()
  if (!trimmed) return false
  if (trimmed === '*') return true

  // Contains unambiguous CSS selector syntax (.class, #id, :pseudo, [attr])
  if (CSS_SELECTOR_MARKER_PATTERN.test(trimmed)) return true

  // Known HTML tag name (possibly with trailing pseudo-element stripped above)
  return HTML_TAG_NAMES.has(trimmed.toLowerCase())
}

function isValidCssSelectorList(rawSelectorList: string): boolean {
  const cleaned = rawSelectorList.replace(/\/\*[\s\S]*?\*\//g, '').trim()
  if (!cleaned) return false
  if (/[?!{}]/.test(cleaned)) return false
  if (!CSS_SELECTOR_MARKER_PATTERN.test(cleaned)) return false

  const selectors = splitTopLevelCommas(cleaned)
  if (selectors.length === 0) return false

  for (const rawSel of selectors) {
    const sel = rawSel.trim()
    if (!sel || sel.length > 160) return false
    if (!/^[.#:[*a-zA-Z][a-zA-Z0-9_\-.*#:[\]()=,"'~|^$>+ \t\n]*$/.test(sel)) {
      return false
    }

    // Split on combinators and whitespace while keeping quoted attribute values intact
    const tokens = sel
      .replace(/\[[^\]]*\]/g, '[attr]')
      .replace(/\([^)]*\)/g, '()')
      .split(/[\s>+~]+/)
      .filter(Boolean)

    if (tokens.length === 0 || tokens.length > 8) return false

    if (!tokens.every(isValidCssSimpleToken)) {
      return false
    }
  }

  return true
}

function isValidCssDeclarationBlock(rawBody: string): boolean {
  const withoutComments = rawBody.replace(/\/\*[\s\S]*?\*\//g, '').trim()
  if (!withoutComments) return false

  const declarations = withoutComments
    .split(';')
    .map((d) => d.trim())
    .filter(Boolean)

  if (declarations.length === 0) return false

  return declarations.every((decl) => CSS_DECLARATION_PATTERN.test(decl))
}

/**
 * Strips standalone CSS rule blocks (e.g. `.simple-job-description-html p, ... { font-size: inherit; }`)
 * that leaked outside `<style>` or `@layer` wrappers. Strict selector + declaration checks
 * ensure prose, curly-brace mentions, and JSON snippets are preserved.
 */
function stripStandaloneCssRuleBlocks(input: string): string {
  let result = ''
  let cursor = 0

  while (cursor < input.length) {
    const lineStart = cursor
    const lineEnd = input.indexOf('\n', cursor)
    const nextLineStart = lineEnd === -1 ? input.length : lineEnd + 1
    const line = input.slice(lineStart, lineEnd === -1 ? input.length : lineEnd)
    const trimmedLine = line.trim()

    // Quick pre-check: candidate CSS rule lines start with selector-like characters
    if (
      !trimmedLine ||
      !/^[.#:[*a-zA-Z]/.test(trimmedLine) ||
      trimmedLine.startsWith('{')
    ) {
      result += input.slice(lineStart, nextLineStart)
      cursor = nextLineStart
      continue
    }

    // Look for opening '{' without crossing a blank line or closing '}'
    let searchPos = lineStart
    let openBraceIndex = -1
    let aborted = false

    while (searchPos < input.length) {
      const ch = input[searchPos]
      if (ch === '{') {
        openBraceIndex = searchPos
        break
      }
      if (ch === '}') {
        aborted = true
        break
      }
      if (ch === '\n') {
        // Stop if next line is blank (separates paragraphs)
        let peek = searchPos + 1
        while (peek < input.length && (input[peek] === ' ' || input[peek] === '\t' || input[peek] === '\r')) {
          peek += 1
        }
        if (peek < input.length && input[peek] === '\n') {
          aborted = true
          break
        }
      }
      searchPos += 1
    }

    if (aborted || openBraceIndex === -1) {
      result += input.slice(lineStart, nextLineStart)
      cursor = nextLineStart
      continue
    }

    const selectorPart = input.slice(lineStart, openBraceIndex)
    if (!isValidCssSelectorList(selectorPart)) {
      result += input.slice(lineStart, nextLineStart)
      cursor = nextLineStart
      continue
    }

    const closingIndex = findMatchingCloseBrace(input, openBraceIndex)
    if (closingIndex === -1) {
      result += input.slice(lineStart, nextLineStart)
      cursor = nextLineStart
      continue
    }

    const body = input.slice(openBraceIndex + 1, closingIndex)
    if (!isValidCssDeclarationBlock(body)) {
      result += input.slice(lineStart, nextLineStart)
      cursor = nextLineStart
      continue
    }

    // Both selector list and declarations are valid CSS — skip this block
    cursor = closingIndex + 1
  }

  return result
}

export function formatJobDescription(raw: string | null | undefined): string {
  if (!raw) return ''

  const withoutStyleTags = raw.replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '')
  const withoutAtRules = stripBalancedAtRuleBlocks(withoutStyleTags)
  const withoutStandaloneRules = stripStandaloneCssRuleBlocks(withoutAtRules)

  const normalized = withoutStandaloneRules
    .replace(/\r\n/g, '\n')
    .replace(/[ \t]+$/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim()

  return normalized || raw.trim()
}
