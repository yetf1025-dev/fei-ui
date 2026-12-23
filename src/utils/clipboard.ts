/**
 * Fallback copy via a hidden readonly textarea and `document.execCommand("copy")`.
 * Must stay synchronous so browsers preserve the active user click gesture on non-HTTPS pages.
 */
function fallbackCopyWithExecCommand(text: string): boolean {
  if (
    typeof document === 'undefined' ||
    !document.body ||
    typeof document.execCommand !== 'function'
  ) {
    return false;
  }

  const prevFocus =
    document.activeElement instanceof HTMLElement ? document.activeElement : null;

  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.readOnly = true;
  textarea.setAttribute('aria-hidden', 'true');
  textarea.style.position = 'fixed';
  textarea.style.top = '0';
  textarea.style.left = '-9999px';
  textarea.style.width = '2em';
  textarea.style.height = '2em';
  textarea.style.padding = '0';
  textarea.style.border = 'none';
  textarea.style.outline = 'none';
  textarea.style.boxShadow = 'none';
  textarea.style.background = 'transparent';
  textarea.style.opacity = '0';

  document.body.appendChild(textarea);
  try {
    textarea.focus({ preventScroll: true });
    textarea.select();
    textarea.setSelectionRange(0, text.length);
    return Boolean(document.execCommand('copy'));
  } catch {
    return false;
  } finally {
    textarea.remove();
    prevFocus?.focus({ preventScroll: true });
  }
}

/**
 * Copy text to the system clipboard, falling back to `execCommand("copy")` when
 * `navigator.clipboard` is unavailable (e.g. non-HTTPS intranet HTTP) or rejected.
 * Returns whether the text was actually copied so callers never show false success.
 */
export async function copyTextToClipboard(text: string): Promise<boolean> {
  const value = String(text ?? '');
  const canUseClipboardApi =
    typeof window !== 'undefined' &&
    window.isSecureContext &&
    typeof navigator !== 'undefined' &&
    Boolean(navigator.clipboard) &&
    typeof navigator.clipboard.writeText === 'function';

  if (!canUseClipboardApi) {
    return fallbackCopyWithExecCommand(value);
  }

  try {
    await navigator.clipboard.writeText(value);
    return true;
  } catch {
    return fallbackCopyWithExecCommand(value);
  }
}
