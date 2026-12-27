import { useState } from 'preact/hooks';

interface Props {
  label?: string;
  text: string;
  compact?: boolean;
}

export async function copyTextSafely(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below
    }
  }
  try {
    const el = document.createElement('textarea');
    el.value = text;
    el.setAttribute('readonly', '');
    el.style.position = 'fixed';
    el.style.left = '-9999px';
    document.body.appendChild(el);
    el.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(el);
    return ok;
  } catch {
    return false;
  }
}

export default function CopyLocationButton({
  label = 'Copy location',
  text,
  compact = false,
}: Props) {
  const [copied, setCopied] = useState(false);

  async function handleCopy(e: MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    const ok = await copyTextSafely(text);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  }

  return (
    <button
      type="button"
      class={compact ? 'mini-btn copy-loc-btn' : 'copy-loc-main-btn'}
      onClick={handleCopy}
      aria-live="polite"
    >
      {copied ? 'Copied' : label}
    </button>
  );
}
