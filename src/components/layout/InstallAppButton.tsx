import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { CheckCircle2, Download, Share, Smartphone, WifiOff, X } from 'lucide-react';
import { isIosDevice, isStandaloneMode } from '../../services/pwa';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export const InstallAppButton: React.FC = () => {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState<boolean>(() => isStandaloneMode());
  const [guideOpen, setGuideOpen] = useState(false);
  const [isOffline, setIsOffline] = useState<boolean>(
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );

  useEffect(() => {
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setInstalled(true);
      setDeferredPrompt(null);
      setGuideOpen(false);
    };
    const onOnline = () => setIsOffline(false);
    const onOffline = () => setIsOffline(true);

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);

    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        setInstalled(true);
      }
      setDeferredPrompt(null);
    } else {
      setGuideOpen(true);
    }
  };

  const ios = isIosDevice();

  return (
    <>
      {isOffline && (
        <span
          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 text-[11px] font-semibold"
          title="İnternet bağlantısı yok — çevrimdışı modda çalışıyor"
        >
          <WifiOff className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Çevrimdışı</span>
        </span>
      )}

      {!installed && (
        <button
          type="button"
          onClick={handleInstallClick}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
          title="Uygulamayı Telefona / Cihaza Yükle"
        >
          <Download className="h-3.5 w-3.5" />
          <span className="hidden md:inline">Uygulamayı Yükle</span>
        </button>
      )}

      {guideOpen &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 backdrop-blur-xs p-4 overflow-y-auto"
            onClick={() => setGuideOpen(false)}
          >
            <div
              className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden my-auto"
              onClick={(e) => e.stopPropagation()}
            >
            <div className="px-5 py-4 bg-navy-950 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="h-9 w-9 rounded-xl bg-emerald-500/20 text-emerald-300 flex items-center justify-center">
                  <Smartphone className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold">KPSS Pusula'yı Telefona Kur</h3>
                  <p className="text-[11px] text-slate-300">
                    Mağaza gerekmeden tam ekran & çevrimdışı uygulama
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setGuideOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white cursor-pointer"
                aria-label="Kapat"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs text-slate-700 dark:text-slate-300">
              {/* Android */}
              <div
                className={`p-3.5 rounded-xl border ${
                  !ios
                    ? 'border-emerald-500/50 bg-emerald-50/60 dark:bg-emerald-950/25'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40'
                }`}
              >
                <p className="font-bold text-slate-900 dark:text-white mb-1.5">
                  Android (Chrome / Edge)
                </p>
                <ol className="list-decimal list-inside space-y-1 leading-relaxed">
                  <li>Sağ üstteki tarayıcı menüsüne (<strong>⋮</strong>) dokun.</li>
                  <li><strong>"Uygulamayı Yükle"</strong> veya <strong>"Ana Ekrana Ekle"</strong> seçeneğine bas.</li>
                  <li>Onayla — KPSS Pusula ikonu telefon ana ekranına eklenecektir.</li>
                </ol>
              </div>

              {/* iPhone / iPad */}
              <div
                className={`p-3.5 rounded-xl border ${
                  ios
                    ? 'border-emerald-500/50 bg-emerald-50/60 dark:bg-emerald-950/25'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40'
                }`}
              >
                <p className="font-bold text-slate-900 dark:text-white mb-1.5 flex items-center gap-1.5">
                  iPhone / iPad (Safari)
                  <Share className="h-3.5 w-3.5 text-navy-600 dark:text-blue-400" />
                </p>
                <ol className="list-decimal list-inside space-y-1 leading-relaxed">
                  <li>Safari alt barındaki <strong>Paylaş</strong> simgesine dokun.</li>
                  <li>Aşağı kaydırıp <strong>"Ana Ekrana Ekle"</strong> seçeneğini seç.</li>
                  <li>Sağ üstten <strong>"Ekle"</strong> de — tam ekran uygulama olarak açılır.</li>
                </ol>
              </div>

              <div className="flex items-start gap-2 text-[11px] text-emerald-700 dark:text-emerald-300 bg-emerald-50/60 dark:bg-emerald-950/20 p-3 rounded-xl">
                <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                <span>
                  Kurulum sonrası internetin yokken bile denemelerini, 30 tercih listeni, hata kumbaranı ve çalışma programını kullanabilirsin.
                </span>
              </div>
            </div>

            <div className="px-5 py-3 bg-slate-50 dark:bg-slate-900/80 border-t border-slate-200 dark:border-slate-800 text-right">
              <button
                type="button"
                onClick={() => setGuideOpen(false)}
                className="px-4 py-2 rounded-xl bg-navy-900 dark:bg-emerald-600 text-white text-xs font-semibold cursor-pointer"
              >
                Anladım
              </button>
            </div>
          </div>
        </div>,
          document.body
        )}
    </>
  );
};
