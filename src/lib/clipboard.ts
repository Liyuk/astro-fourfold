export async function copyText(value: string): Promise<void> {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(value);
      return;
    } catch {
      // Fall back to execCommand when Clipboard API is unavailable or blocked.
    }
  }

  const textarea = document.createElement('textarea');
  textarea.value = value;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.top = '-9999px';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);

  let ok = false;
  try {
    textarea.focus();
    textarea.select();
    ok = Boolean(
      (
        document as Omit<Document, 'execCommand'> & {
          execCommand?: (cmd: string) => boolean;
        }
      ).execCommand?.('copy'),
    );
  } finally {
    textarea.remove();
  }

  if (!ok) {
    throw new Error('Clipboard copy failed');
  }
}
