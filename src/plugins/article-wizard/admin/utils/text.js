const LINE_BLOCK = /^\s*([-*+>•]|\d+[.)])\s/;

/**
 * Joins hard-wrapped email lines: the site renders with remark-breaks, so each
 * remaining single newline would become a <br>.
 */
export const unwrapEmail = (text) => {
  let lines = text.replace(/\r\n?/g, '\n').split('\n');
  const signature = lines.indexOf('-- ');
  if (signature !== -1) {
    lines = lines.slice(0, signature);
  }

  const paragraphs = [];
  let current = [];
  for (const raw of lines) {
    const line = raw.trimEnd();
    if (!line.trim()) {
      if (current.length) {
        paragraphs.push(current);
        current = [];
      }
    } else if (!current.length || LINE_BLOCK.test(line)) {
      current.push(line.trim());
    } else {
      current[current.length - 1] += ` ${line.trim()}`;
    }
  }
  if (current.length) {
    paragraphs.push(current);
  }
  return paragraphs.map((paragraph) => paragraph.join('\n')).join('\n\n');
};

export const toIsoDate = (date) =>
  [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');

const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });
export const naturalSort = (files) => [...files].sort((a, b) => collator.compare(a.name, b.name));
