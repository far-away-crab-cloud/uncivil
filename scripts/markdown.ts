// The little of Markdown that the project's notes use, as HTML: for the pages of the site that are made from them (scripts/site.ts).
// Headings, paragraphs, numbered and bulleted lists (one inside the other), tables, and in a line bold, italics, code and links.

/** Text as HTML. */
export const esc = (s: string): string => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** A heading as the name of its place on the page, the way GitHub names it: "### Firing back" is "firing-back". A version keeps its parts apart, or 1.1.10 and 1.11.0 would be one place. */
export const anchorOf = (heading: string): string =>
  heading.trim().replace(/^(\d+)\.(\d+)\.(\d+)$/, '$1-$2-$3').toLowerCase().replace(/[^\p{L}\p{N} _-]/gu, '').trim().replace(/ /g, '-');

/** One line of text. `link` says where a link goes on the page that is being made, or null if it goes nowhere there: then only its words stay. */
export function inline(text: string, link: (href: string) => string | null): string {
  return esc(text)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_all, words: string, href: string) => {
      const to = link(href.replace(/&amp;/g, '&'));
      return to ? `<a href="${esc(to)}">${words}</a>` : words;
    })
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^*])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>');
}

/** Markdown as HTML. `deeper` lowers every heading by so many levels: 1 makes "## The turn" an h3. */
export function markdown(md: string, link: (href: string) => string | null, deeper = 0): string {
  const out: string[] = [];
  const lines = md.replace(/\r\n/g, '\n').split('\n');
  const say = (text: string) => inline(text, link);
  const cells = (row: string) => row.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    const heading = /^(#{1,5}) (.*)$/.exec(line);
    if (!line.trim()) i++;
    else if (heading) {
      const level = Math.min(6, heading[1].length + deeper);
      out.push(`<h${level} id="${anchorOf(heading[2])}">${say(heading[2])}</h${level}>`);
      i++;
    } else if (line.startsWith('|') && /^\|[\s:|-]+\|$/.test(lines[i + 1]?.trim() ?? '')) {
      const head = cells(line);
      const rows: string[][] = [];
      for (i += 2; i < lines.length && lines[i].startsWith('|'); i++) rows.push(cells(lines[i]));
      out.push(
        `<div class="table"><table>\n<thead><tr>${head.map((c) => `<th scope="col">${say(c)}</th>`).join('')}</tr></thead>\n<tbody>\n${rows
          .map((r) => `<tr>${r.map((c, k) => (k ? `<td>${say(c)}</td>` : `<th scope="row">${say(c)}</th>`)).join('')}</tr>`)
          .join('\n')}\n</tbody>\n</table></div>`,
      );
    } else if (/^\s*([-*]|\d+\.) /.test(line)) {
      // lists, one inside the other by how far each line stands in
      const open: { indent: number; tag: string }[] = [];
      for (; i < lines.length && /^\s*([-*]|\d+\.) /.test(lines[i]); i++) {
        const [, space, mark, text] = /^(\s*)([-*]|\d+\.) (.*)$/.exec(lines[i])!;
        const tag = /\d/.test(mark) ? 'ol' : 'ul';
        while (open.length && open.at(-1)!.indent > space.length) out.push(`</li></${open.pop()!.tag}>`);
        if (open.length && open.at(-1)!.indent === space.length) out.push('</li>');
        else {
          open.push({ indent: space.length, tag });
          // a list that goes on after a paragraph keeps its numbers
          out.push(tag === 'ol' && mark !== '1.' ? `<ol start="${parseInt(mark, 10)}">` : `<${tag}>`);
        }
        out.push(`<li>${say(text)}`);
      }
      while (open.length) out.push(`</li></${open.pop()!.tag}>`);
    } else {
      const para = [line];
      for (i++; i < lines.length && lines[i].trim() && !/^(#{1,5} |\||\s*([-*]|\d+\.) )/.test(lines[i]); i++) para.push(lines[i]);
      out.push(`<p>${say(para.join(' '))}</p>`);
    }
  }
  return out.join('\n');
}
