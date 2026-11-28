const OPEN_TAG = '<think>';
const CLOSE_TAG = '</think>';

/** A streamed reply may end half-way through the opening tag, e.g. "<thi". */
function withoutPartialOpenTag(text: string): string {
  for (let length = Math.min(OPEN_TAG.length - 1, text.length); length > 0; length--) {
    if (OPEN_TAG.startsWith(text.slice(-length))) return text.slice(0, -length);
  }
  return text;
}

/**
 * Removes thinking text from a reply, finished or still streaming:
 * complete blocks, an unfinished block (hidden until it closes), and a stray closing tag
 * whose opening tag was part of the prompt.
 */
export function stripThinking(text: string): string {
  let rest = text;
  const strayClose = rest.indexOf(CLOSE_TAG);
  if (strayClose !== -1 && (rest.indexOf(OPEN_TAG) === -1 || strayClose < rest.indexOf(OPEN_TAG))) {
    rest = rest.slice(strayClose + CLOSE_TAG.length);
  }

  let visible = '';
  for (;;) {
    const open = rest.indexOf(OPEN_TAG);
    if (open === -1) {
      visible += withoutPartialOpenTag(rest);
      break;
    }
    visible += rest.slice(0, open);
    const close = rest.indexOf(CLOSE_TAG, open + OPEN_TAG.length);
    if (close === -1) break;
    rest = rest.slice(close + CLOSE_TAG.length);
  }
  return visible.trimStart();
}
