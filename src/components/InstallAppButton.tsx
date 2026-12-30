import { useEffect, useState } from 'preact/hooks';
import { getUiLang, subscribeUiLang, t, type UiLang } from '@/lib/i18n';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

interface Props {
  showFallbackHint?: boolean;
  compact?: boolean;
}

export default function InstallAppButton({ showFallbackHint = false, compact = false }: Props) {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [isIos, setIsIos] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [uiLang, setUiLang] = useState<UiLang>('en');

  useEffect(() => {
    setUiLang(getUiLang());
    return subscribeUiLang(setUiLang);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const standalone =
      window.matchMedia?.('(display-mode: standalone)').matches ||
      Boolean((navigator as Navigator & { standalone?: boolean }).standalone);
    if (standalone) {
      setInstalled(true);
      return;
    }

    const ua = navigator.userAgent || '';
    setIsIos(/iphone|ipad|ipod/i.test(ua) && !/crios|fxios/i.test(ua));

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const onInstalled = () => {
      setDeferredPrompt(null);
      setInstalled(true);
      setStatus('Ula is installed on your device.');
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  async function handleInstall() {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setInstalled(true);
      setStatus('Installing Ula…');
    } else {
      setStatus('Install cancelled. You can install anytime from your browser menu.');
    }
    setDeferredPrompt(null);
  }

  if (installed) {
    if (!showFallbackHint) return null;
    return (
      <div class="install-card">
        <div>
          <p class="install-title">{t('install.installed_title', uiLang)}</p>
          <p class="install-desc">{t('install.installed_desc', uiLang)}</p>
        </div>
      </div>
    );
  }

  if (deferredPrompt) {
    if (compact) {
      return (
        <button type="button" class="install-btn install-btn-compact" onClick={handleInstall}>
          {t('install.btn', uiLang)}
        </button>
      );
    }
    return (
      <div class="install-card">
        <div>
          <p class="install-title">{t('install.cta_title', uiLang)}</p>
          <p class="install-desc">{t('install.cta_desc', uiLang)}</p>
          {status && <p class="install-status" role="status">{status}</p>}
        </div>
        <button type="button" class="install-btn" onClick={handleInstall}>
          {t('install.btn', uiLang)}
        </button>
      </div>
    );
  }

  if (!showFallbackHint) return null;

  return (
    <div class="install-card">
      <div>
        <p class="install-title">{t('install.phone_title', uiLang)}</p>
        <p class="install-desc">
          {isIos ? t('install.ios_hint', uiLang) : t('install.android_hint', uiLang)}
        </p>
        {status && <p class="install-status" role="status">{status}</p>}
      </div>
    </div>
  );
}
