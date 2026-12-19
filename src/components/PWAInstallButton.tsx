import React, { useState } from 'react';
import { Download, Share, WifiOff, X } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC<{
  variant?: 'sidebar' | 'prominent';
  className?: string;
}> = ({ variant = 'sidebar', className = '' }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const label = isInstallable ? 'تثبيت التطبيق' : isIOS ? 'تثبيت على iPhone' : 'تثبيت كتطبيق';

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowIOSGuide(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={
          variant === 'prominent'
            ? `inline-flex items-center justify-center gap-2 rounded-lg bg-[#0F766E] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#0D655E] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${className}`
            : `inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap cursor-pointer ${className}`
        }
      >
        <Download className="h-4 w-4 shrink-0" />
        <span>{label}</span>
      </button>

      {showIOSGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-guide-title"
        >
          <div className="w-full max-w-sm rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <h3 id="pwa-guide-title" className="text-base font-bold text-slate-900 dark:text-white">
                تثبيت مداد على هاتفك
              </h3>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="rounded-lg p-1 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                aria-label="إغلاق نافذة التثبيت"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {isIOS ? (
              <ol className="mt-4 space-y-2.5 text-sm leading-6 text-slate-600 dark:text-slate-300 list-decimal pr-5">
                <li>
                  افتح الصفحة في متصفح <strong className="text-slate-900 dark:text-white">Safari</strong>.
                </li>
                <li>
                  اضغط على أيقونة المشاركة <Share className="inline h-4 w-4 mx-0.5 align-middle" /> في الشريط السفلي.
                </li>
                <li>
                  اختر <strong className="text-slate-900 dark:text-white">إضافة إلى الشاشة الرئيسية</strong> ثم <strong className="text-slate-900 dark:text-white">إضافة</strong>.
                </li>
              </ol>
            ) : (
              <ol className="mt-4 space-y-2.5 text-sm leading-6 text-slate-600 dark:text-slate-300 list-decimal pr-5">
                <li>
                  من متصفح <strong className="text-slate-900 dark:text-white">Chrome</strong> افتح قائمة المتصفح (النقاط الثلاث).
                </li>
                <li>
                  اختر <strong className="text-slate-900 dark:text-white">تثبيت التطبيق</strong> أو <strong className="text-slate-900 dark:text-white">الإضافة إلى الشاشة الرئيسية</strong>.
                </li>
                <li>
                  وإذا أردت ملف <strong className="text-slate-900 dark:text-white">APK</strong> مستقل، افتح قسم <strong className="text-slate-900 dark:text-white">تثبيت APK</strong> في التطبيق.
                </li>
              </ol>
            )}
            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="mt-5 w-full rounded-lg bg-[#0F766E] py-2.5 text-sm font-medium text-white hover:bg-[#0D655E] transition-colors cursor-pointer"
            >
              فهمت
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-20 md:bottom-4 left-4 z-50 flex items-center gap-2 rounded-lg bg-amber-600 px-3 py-2 text-xs font-medium text-white shadow-lg"
    >
      <WifiOff className="h-3.5 w-3.5 shrink-0" />
      <span>لا يوجد اتصال بالإنترنت — يتم عرض البيانات المحفوظة محلياً</span>
    </div>
  );
};
