import { Suspense, useEffect, useRef } from 'react';
import { Route, Routes, useLocation } from 'react-router';
import { ErrorBoundary } from '../ui/ErrorBoundary.js';
import { loadRoomFonts } from '../ui/fonts.js';
import { Loading } from '../ui/Loading.js';
import { Footer } from './Footer.js';
import { Header } from './Header.js';
import { roomForPath } from './roomForPath.js';
import { ROUTES } from './routes.js';
import { useRouteEffects } from './useRouteEffects.js';

export function Layout() {
  const { pathname } = useLocation();
  const room = roomForPath(pathname);
  const main = useRef<HTMLElement>(null);
  useRouteEffects(main);

  useEffect(() => {
    document.documentElement.dataset.room = room;
    loadRoomFonts(room);
  }, [room]);

  return (
    <div data-room={room} className="room flex min-h-screen flex-col pb-[env(safe-area-inset-bottom)]">
      <a
        href="#main"
        className="panel sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:px-4 focus:py-3"
      >
        Skip to content
      </a>
      <Header />
      <main id="main" ref={main} tabIndex={-1} className="flex flex-1 flex-col">
        <ErrorBoundary resetKey={pathname}>
          {/* Keyed so a new page never shows behind the previous one while it loads. */}
          <Suspense key={pathname.split('/')[1]} fallback={<div className="mx-auto w-full max-w-page px-4 py-10"><Loading label="Opening the page" /></div>}>
            <Routes>
              {ROUTES.map((r) => (
                <Route key={r.path} path={r.path} element={r.element} />
              ))}
            </Routes>
          </Suspense>
        </ErrorBoundary>
      </main>
      <Footer />
    </div>
  );
}
