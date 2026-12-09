import React, { useEffect, useRef, useState } from 'react';
import { BrowserRouter, Routes, Route, useLocation, useNavigate } from 'react-router-dom';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ContentProvider, useContent } from './context/ContentContext';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { Header } from './components/Header';
import { Preloader } from './components/Preloader';
import { CustomCursor } from './components/CustomCursor';
import { PageTransition } from './components/PageTransition';
import { FloatingUI } from './components/FloatingUI';
import { EntrancePopup } from './components/EntrancePopup';
import { HomePage } from './pages/HomePage';
import { MenuPage } from './pages/MenuPage';
import { BrandStoryPage } from './pages/BrandStoryPage';
import { BookingPage } from './pages/BookingPage';
import { AdminPage } from './pages/AdminPage';

gsap.registerPlugin(ScrollTrigger);

const PublicSiteShell: React.FC = () => {
  const location = useLocation();
  const routerNavigate = useNavigate();
  const { language, t } = useLanguage();
  const { content } = useContent();
  const lenisRef = useRef<Lenis | null>(null);

  const [preloaderDone, setPreloaderDone] = useState(false);
  const [transitionPhase, setTransitionPhase] = useState<'idle' | 'entering' | 'exiting'>('idle');

  // Check Metropolis font availability once; log console warning if missing
  useEffect(() => {
    if (typeof document === 'undefined' || !('fonts' in document)) return;
    document.fonts
      .load('800 16px "Metropolis"')
      .then((faces) => {
        if (!faces || faces.length === 0) {
          console.warn(
            '[Halmaek] Metropolis font files were not found in /public/fonts/. Falling back to Montserrat / Be Vietnam Pro.'
          );
        }
      })
      .catch(() => {
        console.warn(
          '[Halmaek] Unable to load Metropolis font from /public/fonts/. Falling back to Montserrat / Be Vietnam Pro.'
        );
      });
  }, []);

  // Sync SEO meta tags & favicon per route and language
  useEffect(() => {
    const seo = content.settings.seo[language];
    const path = location.pathname;
    const title =
      path === '/menu'
        ? seo.menuTitle
        : path === '/thuong-hieu'
        ? seo.brandTitle
        : path === '/dat-ban'
        ? `${t.bookingPage.heroTitle} – Halmaek Bia Bà Ngoại`
        : seo.homeTitle;
    const desc =
      path === '/menu'
        ? seo.menuDesc
        : path === '/thuong-hieu'
        ? seo.brandDesc
        : path === '/dat-ban'
        ? t.bookingPage.heroSubtitle
        : seo.homeDesc;

    document.title = title;
    const setMeta = (selector: string, attr: string, val: string) => {
      const el = document.querySelector<HTMLMetaElement>(selector);
      if (el) el.setAttribute(attr, val);
    };
    setMeta('meta[name="description"]', 'content', desc);
    setMeta('meta[property="og:title"]', 'content', title);
    setMeta('meta[property="og:description"]', 'content', desc);

    if (seo.ogImage) {
      let ogImg = document.querySelector<HTMLMetaElement>('meta[property="og:image"]');
      if (!ogImg) {
        ogImg = document.createElement('meta');
        ogImg.setAttribute('property', 'og:image');
        document.head.appendChild(ogImg);
      }
      ogImg.content = seo.ogImage;
    }

    if (content.media.favicon) {
      let fav = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
      if (!fav) {
        fav = document.createElement('link');
        fav.rel = 'icon';
        document.head.appendChild(fav);
      }
      fav.href = content.media.favicon;
    }
  }, [
    content.settings.seo,
    content.media.favicon,
    language,
    location.pathname,
    t.bookingPage.heroSubtitle,
    t.bookingPage.heroTitle,
  ]);

  // Initialize Lenis smooth scrolling synced with GSAP ScrollTrigger
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const lenis = new Lenis({
      lerp: 0.09,
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', ScrollTrigger.update);

    const update = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(update);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(update);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Refresh ScrollTrigger after images finish loading
  useEffect(() => {
    const onLoad = () => ScrollTrigger.refresh();
    window.addEventListener('load', onLoad);
    return () => window.removeEventListener('load', onLoad);
  }, []);

  // Scroll to hash or top on location change
  useEffect(() => {
    const scrollToHash = () => {
      if (location.hash) {
        const id = location.hash.replace('#', '');
        const el = document.getElementById(id);
        if (el) {
          if (lenisRef.current) {
            lenisRef.current.scrollTo(el, { offset: -72 });
          } else {
            el.scrollIntoView({ behavior: 'smooth' });
          }
          return;
        }
      }
      if (lenisRef.current) {
        lenisRef.current.scrollTo(0, { immediate: true });
      } else {
        window.scrollTo(0, 0);
      }
    };

    const timer = setTimeout(() => {
      scrollToHash();
      ScrollTrigger.refresh();
    }, 90);

    return () => clearTimeout(timer);
  }, [location.pathname, location.hash]);

  const handleNavigate = (to: string) => {
    const [targetPathAndQuery, targetHash] = to.split('#');
    const rawTarget = targetPathAndQuery || '/';
    const cleanPath = rawTarget.split('?')[0] || '/';

    if (cleanPath === location.pathname && targetHash) {
      const el = document.getElementById(targetHash);
      if (el) {
        if (lenisRef.current) {
          lenisRef.current.scrollTo(el, { offset: -72 });
        } else {
          el.scrollIntoView({ behavior: 'smooth' });
        }
      }
      return;
    }

    if (cleanPath === location.pathname && !targetHash && !rawTarget.includes('?')) {
      if (lenisRef.current) {
        lenisRef.current.scrollTo(0);
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      routerNavigate(to);
      return;
    }

    // 0.8s bottom-in -> logo flash -> top-out wipe
    setTransitionPhase('entering');
    setTimeout(() => {
      routerNavigate(to);
      setTransitionPhase('exiting');
      setTimeout(() => {
        setTransitionPhase('idle');
      }, 400);
    }, 380);
  };

  const handleOpenBooking = (note = '') => {
    const target = content.settings.bookingTarget;
    if (target === 'tel') {
      window.location.href = `tel:${content.settings.hotline1.replace(/\s+/g, '')}`;
      return;
    }
    if (target === 'zalo') {
      window.open(content.settings.zaloUrl, '_blank', 'noopener,noreferrer');
      return;
    }
    if (target === 'link' && content.settings.bookingCustomUrl) {
      window.open(content.settings.bookingCustomUrl, '_blank', 'noopener,noreferrer');
      return;
    }
    const dest = note ? `/dat-ban?note=${encodeURIComponent(note)}` : '/dat-ban';
    handleNavigate(dest);
  };

  const handleScrollToTop = () => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const activeNavPath = location.hash
    ? `${location.pathname}${location.hash}`
    : location.pathname;

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white selection:bg-[#E60012] selection:text-white">
      <Preloader onComplete={() => setPreloaderDone(true)} />
      {location.pathname !== '/dat-ban' && <CustomCursor />}
      <PageTransition phase={transitionPhase} />

      <Header
        onNavigate={handleNavigate}
        onOpenBooking={() => handleOpenBooking()}
        currentPath={activeNavPath}
      />

      <main>
        <Routes>
          <Route
            path="/"
            element={
              <HomePage
                onNavigate={handleNavigate}
                onOpenBooking={handleOpenBooking}
                preloaderDone={preloaderDone}
              />
            }
          />
          <Route
            path="/menu"
            element={
              <MenuPage
                onNavigate={handleNavigate}
                onOpenBooking={handleOpenBooking}
                preloaderDone={preloaderDone}
              />
            }
          />
          <Route
            path="/thuong-hieu"
            element={
              <BrandStoryPage
                onNavigate={handleNavigate}
                onOpenBooking={handleOpenBooking}
                preloaderDone={preloaderDone}
              />
            }
          />
          <Route
            path="/dat-ban"
            element={
              <BookingPage
                onNavigate={handleNavigate}
                onOpenBooking={handleOpenBooking}
                preloaderDone={preloaderDone}
              />
            }
          />
          <Route
            path="*"
            element={
              <HomePage
                onNavigate={handleNavigate}
                onOpenBooking={handleOpenBooking}
                preloaderDone={preloaderDone}
              />
            }
          />
        </Routes>
      </main>

      <FloatingUI
        onOpenBooking={() => handleOpenBooking()}
        onScrollToTop={handleScrollToTop}
      />

      <EntrancePopup onOpenBooking={() => handleOpenBooking()} />
    </div>
  );
};

const RootRouter: React.FC = () => {
  const location = useLocation();
  const isAdmin = location.pathname === '/admin' || location.pathname.startsWith('/admin/');

  if (isAdmin) {
    return (
      <Routes>
        <Route path="/admin" element={<AdminPage />} />
        <Route path="/admin/*" element={<AdminPage />} />
      </Routes>
    );
  }

  return <PublicSiteShell />;
};

export default function App() {
  return (
    <ContentProvider>
      <LanguageProvider>
        <BrowserRouter>
          <RootRouter />
        </BrowserRouter>
      </LanguageProvider>
    </ContentProvider>
  );
}
