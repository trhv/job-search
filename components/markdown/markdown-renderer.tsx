'use client'

import React, { useState } from 'react'
import { Check, Copy } from 'lucide-react'

type MarkdownRendererProps = {
  content: string
  className?: string
  dir?: 'ltr' | 'rtl' | 'auto'
  preserveLineBreaks?: boolean
  proseSize?: 'sm' | 'base'
}

function CodeBlock({ code, language }: { code: string; language: string }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Ignore copy error
    }
  }

  return (
    <div className="my-4 rounded-lg border border-border bg-muted/40 overflow-hidden font-mono text-xs">
      <div className="flex items-center justify-between px-3 py-1.5 bg-muted/70 border-b border-border text-muted-foreground select-none">
        <span className="uppercase tracking-wider font-semibold text-[10px]">
          {language || 'text'}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="flex items-center gap-1 text-xs hover:text-foreground transition-colors px-1.5 py-0.5 rounded hover:bg-background/80"
          title="Copy code"
        >
          {copied ? (
            <>
              <Check className="w-3 h-3 text-green-500" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3 h-3" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="p-4 overflow-x-auto text-foreground text-xs leading-relaxed">
        <code>{code}</code>
      </pre>
    </div>
  )
}

function renderInline(text: string): React.ReactNode[] {
  // Tokenize inline markdown: code, bold, italic, strikethrough, links, images
  const nodes: React.ReactNode[] = []
  let remaining = text
  let key = 0

  while (remaining.length > 0) {
    // Image: ![alt](url)
    const imgMatch = remaining.match(/^!\[(.*?)\]\((.*?)\)/)
    if (imgMatch) {
      nodes.push(
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          key={key++}
          src={imgMatch[2]}
          alt={imgMatch[1]}
          className="max-w-full h-auto my-2 rounded border border-border inline-block"
        />,
      )
      remaining = remaining.slice(imgMatch[0].length)
      continue
    }

    // Link: [text](url)
    const linkMatch = remaining.match(/^\[(.*?)\]\((.*?)\)/)
    if (linkMatch) {
      nodes.push(
        <a
          key={key++}
          href={linkMatch[2]}
          target="_blank"
          rel="noopener noreferrer"
          className="text-primary underline underline-offset-2 hover:opacity-80 transition-opacity"
        >
          {renderInline(linkMatch[1])}
        </a>,
      )
      remaining = remaining.slice(linkMatch[0].length)
      continue
    }

    // Inline code: `code`
    const codeMatch = remaining.match(/^`([^`]+)`/)
    if (codeMatch) {
      nodes.push(
        <code
          key={key++}
          className="px-1.5 py-0.5 mx-0.5 text-xs font-mono rounded bg-muted text-foreground border border-border/50"
        >
          {codeMatch[1]}
        </code>,
      )
      remaining = remaining.slice(codeMatch[0].length)
      continue
    }

    // Bold: **text** or __text__
    const boldMatch = remaining.match(/^(\*\*|__)(.*?)\1/)
    if (boldMatch) {
      nodes.push(
        <strong key={key++} className="font-semibold text-foreground">
          {renderInline(boldMatch[2])}
        </strong>,
      )
      remaining = remaining.slice(boldMatch[0].length)
      continue
    }

    // Strikethrough: ~~text~~
    const strikeMatch = remaining.match(/^~~(.*?)~~/)
    if (strikeMatch) {
      nodes.push(
        <del key={key++} className="line-through text-muted-foreground">
          {renderInline(strikeMatch[1])}
        </del>,
      )
      remaining = remaining.slice(strikeMatch[0].length)
      continue
    }

    // Italic: *text* or _text_
    const italicMatch = remaining.match(/^(\*|_)(.*?)\1/)
    if (italicMatch) {
      nodes.push(
        <em key={key++} className="italic text-foreground">
          {renderInline(italicMatch[2])}
        </em>,
      )
      remaining = remaining.slice(italicMatch[0].length)
      continue
    }

    // Plain text up to next special char
    const nextSpecial = remaining.search(/[`*~_![]/)
    if (nextSpecial === -1) {
      nodes.push(remaining)
      break
    } else if (nextSpecial === 0) {
      nodes.push(remaining[0])
      remaining = remaining.slice(1)
    } else {
      nodes.push(remaining.slice(0, nextSpecial))
      remaining = remaining.slice(nextSpecial)
    }
  }

  return nodes
}

export function MarkdownRenderer({
  content,
  className = '',
  dir,
  preserveLineBreaks = false,
  proseSize = 'sm',
}: MarkdownRendererProps) {
  const bodyTextClass =
    proseSize === 'base'
      ? 'text-[15px] text-foreground leading-7'
      : 'text-sm text-foreground leading-relaxed'
  const lines = content.split('\n')
  const elements: React.ReactNode[] = []
  let keyIndex = 0

  let i = 0
  while (i < lines.length) {
    const line = lines[i]

    // Blank lines
    if (!line.trim()) {
      i++
      continue
    }

    // Fenced Code Block ```
    if (line.trim().startsWith('```')) {
      const language = line.trim().slice(3).trim()
      const codeLines: string[] = []
      i++
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i])
        i++
      }
      if (i < lines.length && lines[i].trim().startsWith('```')) {
        i++ // consume closing ```
      }
      elements.push(
        <CodeBlock
          key={keyIndex++}
          code={codeLines.join('\n')}
          language={language}
        />,
      )
      continue
    }

    // Headings # through ######
    const headingMatch = line.match(/^(#{1,6})\s+(.*)$/)
    if (headingMatch) {
      const level = headingMatch[1].length
      const title = headingMatch[2]
      if (level === 1) {
        elements.push(
          <h1 key={keyIndex++} className="text-2xl font-bold tracking-tight text-foreground pb-2 border-b border-border mt-6 mb-3 first:mt-0">
            {renderInline(title)}
          </h1>,
        )
      } else if (level === 2) {
        elements.push(
          <h2 key={keyIndex++} className="text-xl font-bold tracking-tight text-foreground pb-1.5 border-b border-border mt-5 mb-2.5">
            {renderInline(title)}
          </h2>,
        )
      } else if (level === 3) {
        elements.push(
          <h3 key={keyIndex++} className="text-lg font-semibold text-foreground mt-4 mb-2">
            {renderInline(title)}
          </h3>,
        )
      } else if (level === 4) {
        elements.push(
          <h4 key={keyIndex++} className="text-base font-semibold text-foreground mt-3 mb-1.5">
            {renderInline(title)}
          </h4>,
        )
      } else {
        elements.push(
          <h5 key={keyIndex++} className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mt-3 mb-1">
            {renderInline(title)}
          </h5>,
        )
      }
      i++
      continue
    }

    // Horizontal Rule ---, ***, ___
    if (/^(\*{3,}|-{3,}|_{3,})$/.test(line.trim())) {
      elements.push(<hr key={keyIndex++} className="my-6 border-border" />)
      i++
      continue
    }

    // Blockquote >
    if (line.startsWith('>')) {
      const quoteLines: string[] = []
      while (i < lines.length && lines[i].startsWith('>')) {
        quoteLines.push(lines[i].replace(/^>\s?/, ''))
        i++
      }
      elements.push(
        <blockquote
          key={keyIndex++}
          className="border-s-4 border-primary/50 ps-4 py-1 my-3 italic text-muted-foreground bg-muted/20 rounded-e"
        >
          {quoteLines.map((ql, qIdx) => (
            <p key={qIdx} className={`my-1 ${proseSize === 'base' ? 'text-[15px] leading-7' : 'text-sm leading-relaxed'}`}>
              {renderInline(ql)}
            </p>
          ))}
        </blockquote>,
      )
      continue
    }

    // Table: line containing |
    if (line.includes('|') && i + 1 < lines.length && lines[i + 1].includes('|') && lines[i + 1].includes('-')) {
      const parseRow = (rowStr: string) => {
        let trimmed = rowStr.trim()
        if (trimmed.startsWith('|')) trimmed = trimmed.slice(1)
        if (trimmed.endsWith('|')) trimmed = trimmed.slice(0, -1)
        return trimmed.split('|').map((c) => c.trim())
      }

      const headerCells = parseRow(lines[i])
      const alignRow = parseRow(lines[i + 1])
      const alignments = alignRow.map((a) => {
        if (a.startsWith(':') && a.endsWith(':')) return 'text-center'
        if (a.endsWith(':')) return 'text-end'
        return 'text-start'
      })

      i += 2
      const bodyRows: string[][] = []
      while (i < lines.length && lines[i].includes('|') && lines[i].trim()) {
        bodyRows.push(parseRow(lines[i]))
        i++
      }

      elements.push(
        <div key={keyIndex++} className="my-4 overflow-x-auto rounded-lg border border-border">
          <table className="w-full text-start text-sm border-collapse">
            <thead className="bg-muted/60 border-b border-border">
              <tr>
                {headerCells.map((cell, cIdx) => (
                  <th
                    key={cIdx}
                    className={`px-4 py-2.5 font-semibold text-foreground ${alignments[cIdx] || 'text-start'}`}
                  >
                    {renderInline(cell)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {bodyRows.map((row, rIdx) => (
                <tr key={rIdx} className="hover:bg-muted/20 transition-colors">
                  {row.map((cell, cIdx) => (
                    <td
                      key={cIdx}
                      className={`px-4 py-2 text-foreground/90 ${alignments[cIdx] || 'text-start'}`}
                    >
                      {renderInline(cell)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>,
      )
      continue
    }

    // Task List or Regular List
    // - [ ] or - [x]
    if (/^\s*[-*+]\s+\[([ xX])\]\s+(.*)$/.test(line)) {
      const taskItems: { checked: boolean; text: string }[] = []
      while (i < lines.length) {
        const match = lines[i].match(/^\s*[-*+]\s+\[([ xX])\]\s+(.*)$/)
        if (!match) break
        taskItems.push({
          checked: match[1].toLowerCase() === 'x',
          text: match[2],
        })
        i++
      }
      elements.push(
        <ul key={keyIndex++} className="my-2.5 space-y-1.5 list-none ps-1">
          {taskItems.map((item, tIdx) => (
            <li key={tIdx} className={`flex items-start gap-2 ${bodyTextClass}`}>
              <input
                type="checkbox"
                checked={item.checked}
                readOnly
                className="mt-1.5 h-3.5 w-3.5 rounded border-border accent-primary cursor-default"
              />
              <span className={item.checked ? 'line-through text-muted-foreground' : ''}>
                {renderInline(item.text)}
              </span>
            </li>
          ))}
        </ul>,
      )
      continue
    }

    // Unordered List (- or * or +)
    if (/^\s*[-*+]\s+(.*)$/.test(line)) {
      const listItems: string[] = []
      while (i < lines.length) {
        const match = lines[i].match(/^\s*[-*+]\s+(.*)$/)
        if (!match || /^\s*[-*+]\s+\[([ xX])\]/.test(lines[i])) break
        listItems.push(match[1])
        i++
      }
      elements.push(
        <ul key={keyIndex++} className={`my-2.5 list-disc list-outside ps-5 space-y-1.5 ${bodyTextClass}`}>
          {listItems.map((item, lIdx) => (
            <li key={lIdx}>{renderInline(item)}</li>
          ))}
        </ul>,
      )
      continue
    }

    // Ordered List (1. 2. etc)
    const orderedStartMatch = line.match(/^\s*(\d+)\.\s+(.*)$/)
    if (orderedStartMatch) {
      const startNumber = Number.parseInt(orderedStartMatch[1], 10)
      const listItems: string[] = []
      while (i < lines.length) {
        const match = lines[i].match(/^\s*\d+\.\s+(.*)$/)
        if (!match) break
        listItems.push(match[1])
        i++
      }
      elements.push(
        <ol
          key={keyIndex++}
          start={startNumber !== 1 ? startNumber : undefined}
          className={`my-2.5 list-decimal list-outside ps-5 space-y-1.5 ${bodyTextClass}`}
        >
          {listItems.map((item, lIdx) => (
            <li key={lIdx}>{renderInline(item)}</li>
          ))}
        </ol>,
      )
      continue
    }

    // Regular Paragraph
    const paragraphLines: string[] = []
    while (
      i < lines.length &&
      lines[i].trim() &&
      !lines[i].trim().startsWith('```') &&
      !lines[i].match(/^#{1,6}\s+/) &&
      !lines[i].startsWith('>') &&
      !/^(\*{3,}|-{3,}|_{3,})$/.test(lines[i].trim()) &&
      !(lines[i].includes('|') && i + 1 < lines.length && lines[i + 1].includes('-')) &&
      !/^\s*[-*+]\s+/.test(lines[i]) &&
      !/^\s*\d+\.\s+/.test(lines[i])
    ) {
      paragraphLines.push(lines[i])
      i++
    }

    if (paragraphLines.length > 0) {
      if (preserveLineBreaks && paragraphLines.length > 1) {
        elements.push(
          <div key={keyIndex++} className="my-3 space-y-2 first:mt-0 last:mb-0">
            {paragraphLines.map((pLine, pIdx) => (
              <p key={pIdx} className={bodyTextClass}>
                {renderInline(pLine)}
              </p>
            ))}
          </div>,
        )
      } else {
        elements.push(
          <p key={keyIndex++} className={`my-3 first:mt-0 last:mb-0 ${bodyTextClass}`}>
            {renderInline(paragraphLines.join(' '))}
          </p>,
        )
      }
    }
  }

  return (
    <div dir={dir} className={`prose-container text-foreground max-w-none ${className}`}>
      {elements}
    </div>
  )
}
