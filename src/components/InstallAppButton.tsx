import { useEffect, useState } from 'preact/hooks';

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
          <p class="install-title">App Installed</p>
          <p class="install-desc">Ula is running as an installed app on this device. Opened stops and saved plans stay available offline.</p>
        </div>
      </div>
    );
  }

  if (deferredPrompt) {
    if (compact) {
      return (
        <button type="button" class="install-btn install-btn-compact" onClick={handleInstall}>
          Install app
        </button>
      );
    }
    return (
      <div class="install-card">
        <div>
          <p class="install-title">Install Ula on your device</p>
          <p class="install-desc">Add Ula to your home screen for fast access and offline reading at heritage sites.</p>
          {status && <p class="install-status" role="status">{status}</p>}
        </div>
        <button type="button" class="install-btn" onClick={handleInstall}>
          Install app
        </button>
      </div>
    );
  }

  if (!showFallbackHint) return null;

  return (
    <div class="install-card">
      <div>
        <p class="install-title">Install Ula on your phone</p>
        <p class="install-desc">
          {isIos
            ? 'In Safari, tap Share and choose "Add to Home Screen" to keep Ula handy offline.'
            : 'In Chrome on Android, open the browser menu (three dots) and tap "Install app" or "Add to Home screen".'}
        </p>
        {status && <p class="install-status" role="status">{status}</p>}
      </div>
    </div>
  );
}
