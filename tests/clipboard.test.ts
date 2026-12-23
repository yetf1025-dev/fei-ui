import { mount } from '@vue/test-utils';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { copyTextToClipboard, FCodeBlock, FLogViewer } from '../src/index';
import { toastList } from '../src/components/toast/toast';

function setClipboardEnv(options: {
  isSecureContext: boolean;
  writeText?: ((text: string) => Promise<void>) | undefined;
}) {
  Object.defineProperty(window, 'isSecureContext', {
    value: options.isSecureContext,
    configurable: true,
  });
  Object.defineProperty(navigator, 'clipboard', {
    value: options.writeText ? { writeText: options.writeText } : undefined,
    configurable: true,
  });
}

afterEach(() => {
  vi.restoreAllMocks();
  setClipboardEnv({ isSecureContext: true, writeText: undefined });
  toastList.splice(0, toastList.length);
  document.querySelectorAll('textarea').forEach((el) => el.remove());
});

describe('copyTextToClipboard & copy buttons fallback', () => {
  it('uses Clipboard API in secure context and returns true', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    setClipboardEnv({ isSecureContext: true, writeText });
    const ok = await copyTextToClipboard('hello');
    expect(ok).toBe(true);
    expect(writeText).toHaveBeenCalledWith('hello');
  });

  it('falls back to execCommand on non-HTTPS context where clipboard is undefined', async () => {
    setClipboardEnv({ isSecureContext: false, writeText: undefined });
    const execSpy = vi.fn((cmd: string) => {
      const ta = document.activeElement as HTMLTextAreaElement;
      expect(cmd).toBe('copy');
      expect(ta?.tagName).toBe('TEXTAREA');
      expect(ta?.value).toBe('intranet text');
      return true;
    });
    Object.defineProperty(document, 'execCommand', {
      value: execSpy,
      configurable: true,
    });

    const ok = await copyTextToClipboard('intranet text');
    expect(ok).toBe(true);
    expect(execSpy).toHaveBeenCalledTimes(1);
    expect(document.querySelectorAll('textarea')).toHaveLength(0);
  });

  it('falls back to execCommand when writeText rejects, and returns false when fallback fails', async () => {
    const writeText = vi.fn().mockRejectedValue(new Error('denied'));
    setClipboardEnv({ isSecureContext: true, writeText });
    const execSpy = vi.fn().mockReturnValueOnce(true).mockReturnValueOnce(false);
    Object.defineProperty(document, 'execCommand', {
      value: execSpy,
      configurable: true,
    });

    expect(await copyTextToClipboard('a')).toBe(true);
    expect(await copyTextToClipboard('b')).toBe(false);
  });

  it('FCodeBlock copies via fallback and never shows false success', async () => {
    setClipboardEnv({ isSecureContext: false, writeText: undefined });
    let copiedValue = '';
    Object.defineProperty(document, 'execCommand', {
      value: vi.fn(() => {
        copiedValue = (document.activeElement as HTMLTextAreaElement)?.value ?? '';
        return true;
      }),
      configurable: true,
    });

    const wrapper = mount(FCodeBlock, { props: { code: 'npm run build' } });
    const btn = wrapper.find('.f-code-block__head button');
    await btn.trigger('click');
    await wrapper.vm.$nextTick();
    expect(copiedValue).toBe('npm run build');
    expect(btn.text()).toContain('已复制');

    Object.defineProperty(document, 'execCommand', {
      value: vi.fn(() => false),
      configurable: true,
    });
    await btn.trigger('click');
    await new Promise((r) => setTimeout(r, 0));
    await wrapper.vm.$nextTick();
    expect(wrapper.find('.f-code-block__head button').text()).toContain('复制');
    expect(wrapper.find('.f-code-block__head button').text()).not.toContain('已复制');
    expect(toastList.some((t) => t.tone === 'error')).toBe(true);
  });

  it('FLogViewer copies stripped plain text via fallback', async () => {
    setClipboardEnv({ isSecureContext: false, writeText: undefined });
    let copiedValue = '';
    Object.defineProperty(document, 'execCommand', {
      value: vi.fn(() => {
        copiedValue = (document.activeElement as HTMLTextAreaElement)?.value ?? '';
        return true;
      }),
      configurable: true,
    });

    const wrapper = mount(FLogViewer, {
      props: { logs: ['\x1b[32mOK\x1b[0m build', 'ERR fail'] },
    });
    const buttons = wrapper.findAll('.f-log-viewer__head button');
    const copyBtn = buttons.find((b) => b.text().includes('复制'));
    expect(copyBtn).toBeDefined();
    await copyBtn!.trigger('click');
    await new Promise((r) => setTimeout(r, 0));
    expect(copiedValue).toBe('OK build\nERR fail');
  });
});
