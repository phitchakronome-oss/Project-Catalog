const escapeHtml = (str: string): string =>
  str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')

/**
 * Format basic Markdown from AI replies into safe HTML (escaped against XSS).
 */
export function formatChatMarkdown(raw: string): string {
  if (!raw) return ''
  let safe = escapeHtml(raw)

  // Markdown links with safe http(s) URLs only
  safe = safe.replace(
    /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,
    '<a href="$2" target="_blank" rel="noopener noreferrer" class="underline font-bold text-[#582C83] hover:text-amber-600">$1</a>'
  )

  // Headings (### or ##)
  safe = safe.replace(
    /^#{2,4}\s+(.+)$/gm,
    '<strong class="block font-heading font-extrabold text-slate-900 mt-2 mb-0.5">$1</strong>'
  )

  // Bold **text**
  safe = safe.replace(/\*\*([^*]+)\*\*/g, '<strong class="font-bold text-slate-900">$1</strong>')

  // Inline code `text`
  safe = safe.replace(
    /`([^`]+)`/g,
    '<code class="px-1.5 py-0.5 rounded bg-slate-100 font-mono text-[11px] text-slate-800">$1</code>'
  )

  // Bullet list lines starting with * or -
  safe = safe.replace(
    /^[ \t]*[*-]\s+(.+)$/gm,
    '<span class="flex items-start gap-1.5 my-0.5"><span class="text-amber-500 font-bold shrink-0">•</span><span>$1</span></span>'
  )

  return safe
}
