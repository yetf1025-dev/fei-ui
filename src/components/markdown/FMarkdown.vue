<script lang="ts">
import { defineComponent, h, type VNode } from 'vue';

interface InlineToken {
  type: 'text' | 'strong' | 'em' | 'code' | 'link';
  text: string;
  href?: string;
}

function sanitizeUrl(raw: string): string {
  const trimmed = raw.trim();
  if (/^(https?:|mailto:|\/|#)/i.test(trimmed)) {
    return trimmed;
  }
  return '#';
}

function parseInline(src: string): InlineToken[] {
  const tokens: InlineToken[] = [];
  const pattern = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;
  let last = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(src)) !== null) {
    if (match.index > last) {
      tokens.push({ type: 'text', text: src.slice(last, match.index) });
    }
    const seg = match[0];
    if (seg.startsWith('**') && seg.endsWith('**')) {
      tokens.push({ type: 'strong', text: seg.slice(2, -2) });
    } else if (seg.startsWith('*') && seg.endsWith('*')) {
      tokens.push({ type: 'em', text: seg.slice(1, -1) });
    } else if (seg.startsWith('`') && seg.endsWith('`')) {
      tokens.push({ type: 'code', text: seg.slice(1, -1) });
    } else if (seg.startsWith('[')) {
      const lm = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(seg);
      if (lm) {
        tokens.push({ type: 'link', text: lm[1], href: sanitizeUrl(lm[2]) });
      } else {
        tokens.push({ type: 'text', text: seg });
      }
    }
    last = pattern.lastIndex;
  }

  if (last < src.length) {
    tokens.push({ type: 'text', text: src.slice(last) });
  }
  return tokens;
}

function renderInline(src: string): (string | VNode)[] {
  return parseInline(src).map((tok) => {
    if (tok.type === 'strong') return h('strong', tok.text);
    if (tok.type === 'em') return h('em', tok.text);
    if (tok.type === 'code') return h('code', tok.text);
    if (tok.type === 'link') {
      return h(
        'a',
        { href: tok.href, target: '_blank', rel: 'noopener noreferrer' },
        tok.text
      );
    }
    return tok.text;
  });
}

function renderBlocks(source: string): VNode[] {
  const lines = source.replace(/\r\n/g, '\n').split('\n');
  const nodes: VNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Fenced code block
    if (line.trim().startsWith('```')) {
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      i++;
      nodes.push(h('pre', [h('code', codeLines.join('\n'))]));
      continue;
    }

    if (!line.trim()) {
      i++;
      continue;
    }

    // Heading
    const hm = /^(#{1,3})\s+(.+)$/.exec(line);
    if (hm) {
      const tag = `h${hm[1].length}`;
      nodes.push(h(tag, renderInline(hm[2])));
      i++;
      continue;
    }

    // Blockquote
    if (line.trim().startsWith('> ')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('> ')) {
        quoteLines.push(lines[i].trim().slice(2));
        i++;
      }
      nodes.push(h('blockquote', renderInline(quoteLines.join(' '))));
      continue;
    }

    // Table
    if (line.includes('|') && i + 1 < lines.length && /^\s*\|?\s*[-:| ]+\s*\|?\s*$/.test(lines[i + 1])) {
      const parseCells = (row: string) =>
        row
          .trim()
          .replace(/^\|/, '')
          .replace(/\|$/, '')
          .split('|')
          .map((c) => c.trim());

      const headers = parseCells(line);
      i += 2;
      const bodyRows: string[][] = [];
      while (i < lines.length && lines[i].includes('|') && lines[i].trim()) {
        bodyRows.push(parseCells(lines[i]));
        i++;
      }
      nodes.push(
        h('table', [
          h(
            'thead',
            h(
              'tr',
              headers.map((cell) => h('th', renderInline(cell)))
            )
          ),
          h(
            'tbody',
            bodyRows.map((row) =>
              h(
                'tr',
                row.map((cell) => h('td', renderInline(cell)))
              )
            )
          ),
        ])
      );
      continue;
    }

    // Unordered list
    if (/^\s*[-*]\s+/.test(line)) {
      const items: VNode[] = [];
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
        items.push(h('li', renderInline(lines[i].replace(/^\s*[-*]\s+/, ''))));
        i++;
      }
      nodes.push(h('ul', items));
      continue;
    }

    // Ordered list
    if (/^\s*\d+\.\s+/.test(line)) {
      const items: VNode[] = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        items.push(h('li', renderInline(lines[i].replace(/^\s*\d+\.\s+/, ''))));
        i++;
      }
      nodes.push(h('ol', items));
      continue;
    }

    // Paragraph
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !lines[i].trim().startsWith('```') &&
      !/^(#{1,3})\s+/.test(lines[i]) &&
      !lines[i].trim().startsWith('> ') &&
      !/^\s*[-*]\s+/.test(lines[i]) &&
      !/^\s*\d+\.\s+/.test(lines[i])
    ) {
      paraLines.push(lines[i]);
      i++;
    }
    nodes.push(h('p', renderInline(paraLines.join(' '))));
  }

  return nodes;
}

export default defineComponent({
  name: 'FMarkdown',
  props: {
    content: {
      type: String,
      required: true,
    },
  },
  setup(props) {
    return () => h('div', { class: 'f-markdown' }, renderBlocks(props.content));
  },
});
</script>
