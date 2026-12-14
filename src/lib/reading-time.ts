const WORDS_PER_MINUTE = 400;
const CJK_CHARS_PER_MINUTE = 400;

export function readingMinutes(body?: string, locale = 'zh-cn'): number {
  if (!body) return 1;
  const isChinese = locale.toLowerCase().startsWith('zh');
  if (isChinese) {
    const hanCount = (body.match(/\p{Script=Han}/gu) ?? []).length;
    const latinCount = (body.replace(/\p{Script=Han}/gu, ' ').match(/[A-Za-z0-9]+/g) ?? []).length;
    const total = hanCount + latinCount;
    return Math.max(1, Math.ceil(total / CJK_CHARS_PER_MINUTE));
  }
  const wordCount = (body.match(/[A-Za-z0-9]+/g) ?? []).length;
  return Math.max(1, Math.ceil(wordCount / WORDS_PER_MINUTE));
}
