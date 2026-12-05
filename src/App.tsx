import React, { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { LazyMotion, MotionConfig, domAnimation, m } from 'motion/react';
import { PROFILE_CONFIG } from './config/profile';
import {
  TRANSLATIONS,
  getStoredLanguage,
  saveStoredLanguage,
  type Language,
} from './config/i18n';
import { GeometricBackdrop } from './components/GeometricBackdrop';
import { ProfileHeader } from './components/ProfileHeader';
import { ProfileIdentityCard } from './components/ProfileIdentityCard';
import { FeaturedPortfolioCard } from './components/FeaturedPortfolioCard';
import { SocialGrid } from './components/SocialGrid';
import { ActionButtons } from './components/ActionButtons';
import { usePerformanceMode } from './utils/performance';

const CursorSpotlight = lazy(() => import('./components/CursorSpotlight'));
const DesktopScrollProgress = lazy(() =>
  import('./components/DesktopMotionEffects').then((mod) => ({
    default: mod.DesktopScrollProgress,
  }))
);
const QrProfileModal = lazy(() => import('./components/QrProfileModal'));

export default function App() {
  const { mode, isFinePointer, isMobileMode, isLiteMode, prefersReduced } =
    usePerformanceMode();
  const [language, setLanguage] = useState<Language>(getStoredLanguage);
  const [qrOpen, setQrOpen] = useState(false);
  const [qrMounted, setQrMounted] = useState(false);

  useEffect(() => {
    document.documentElement.lang = language;
    saveStoredLanguage(language);
  }, [language]);

  const handleLanguageChange = useCallback((nextLang: Language) => {
    setLanguage(nextLang);
  }, []);

  const handleOpenQr = useCallback(() => {
    setQrMounted(true);
    setQrOpen(true);
  }, []);

  const handleCloseQr = useCallback(() => {
    setQrOpen(false);
  }, []);

  const t = TRANSLATIONS[language];
  const isDesktopInteractive = mode === 'desktop' && isFinePointer && !prefersReduced;
  const disableFooterMotion = prefersReduced || isLiteMode || isMobileMode;

  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        <div className="relative flex min-h-dvh flex-col">
          <GeometricBackdrop />

          {isDesktopInteractive && (
            <Suspense fallback={null}>
              <CursorSpotlight />
            </Suspense>
          )}

          {mode === 'desktop' && !prefersReduced && (
            <Suspense fallback={null}>
              <DesktopScrollProgress />
            </Suspense>
          )}

          <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-between px-4 py-5 sm:px-6 sm:py-8 lg:px-8">
            <ProfileHeader
              brandName={PROFILE_CONFIG.brandName}
              cardUrl={PROFILE_CONFIG.cardUrl}
              displayName={PROFILE_CONFIG.displayName}
              language={language}
              onLanguageChange={handleLanguageChange}
              t={t.header}
              langSwitcherLabel={t.langSwitcherLabel}
            />

            <main className="my-auto py-2 sm:py-4">
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-stretch lg:gap-5">
                <div className="lg:col-span-5">
                  <ProfileIdentityCard
                    profile={PROFILE_CONFIG}
                    language={language}
                    t={t.identity}
                    onOpenQr={handleOpenQr}
                  />
                </div>

                <div className="flex flex-col justify-between gap-4 lg:col-span-7 lg:gap-5">
                  <FeaturedPortfolioCard
                    featured={PROFILE_CONFIG.featuredLink}
                    t={t.featured}
                  />
                  <SocialGrid links={PROFILE_CONFIG.socialLinks} t={t.social} />
                  <ActionButtons profile={PROFILE_CONFIG} t={t.actions} />
                </div>
              </div>
            </main>

            <m.footer
              initial={disableFooterMotion ? false : { opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="mt-8 border-t border-[#5B95B5]/15 pt-5 pb-2"
            >
              <div className="flex flex-col items-center justify-between gap-2 text-center sm:flex-row sm:text-left">
                <p className="text-aqua-shimmer text-[11px] font-semibold tracking-[0.16em]">
                  {t.footer.tagline}
                </p>
                <div className="flex items-center gap-2 text-xs text-[#DED2D6]/60">
                  <span>
                    © {PROFILE_CONFIG.footerYear} {PROFILE_CONFIG.displayName}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{PROFILE_CONFIG.cardDomain}</span>
                </div>
              </div>
            </m.footer>
          </div>

          {qrMounted && (
            <Suspense fallback={null}>
              <QrProfileModal
                open={qrOpen}
                onClose={handleCloseQr}
                profile={PROFILE_CONFIG}
                t={t}
              />
            </Suspense>
          )}
        </div>
      </MotionConfig>
    </LazyMotion>
  );
}
