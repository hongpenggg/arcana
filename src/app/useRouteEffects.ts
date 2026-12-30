import { useEffect, useRef, type RefObject } from 'react';
import { useLocation, useNavigationType } from 'react-router';
import { titleForPath } from './routes.js';

/** Waits for a lazy page to render its heading, then runs once. */
function whenHeading(root: HTMLElement, run: (h1: HTMLElement | null) => void): () => void {
  const find = () => root.querySelector<HTMLElement>('h1');
  const found = find();
  if (found) {
    run(found);
    return () => {};
  }
  const stop = () => {
    observer.disconnect();
    window.clearTimeout(timer);
  };
  const observer = new MutationObserver(() => {
    const h1 = find();
    if (!h1) return;
    stop();
    run(h1);
  });
  observer.observe(root, { childList: true, subtree: true });
  const timer = window.setTimeout(() => {
    stop();
    run(null);
  }, 8000);
  return stop;
}

/** Document title, scroll position and focus on navigation. */
export function useRouteEffects(main: RefObject<HTMLElement | null>): void {
  const location = useLocation();
  const type = useNavigationType();
  const positions = useRef(new Map<string, number>());
  const lastPath = useRef<string | null>(null);

  useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  }, []);

  useEffect(() => {
    document.title = titleForPath(location.pathname);
  }, [location.pathname]);

  useEffect(() => {
    const save = () => positions.current.set(location.key, window.scrollY);
    window.addEventListener('scroll', save, { passive: true });
    return () => window.removeEventListener('scroll', save);
  }, [location.key]);

  useEffect(() => {
    const root = main.current;
    const previous = lastPath.current;
    lastPath.current = location.pathname;
    // Leave the first load and query-only changes alone.
    if (!root || previous === null || previous === location.pathname) return;
    const saved = type === 'POP' ? positions.current.get(location.key) : undefined;
    window.scrollTo(0, 0);
    // The outgoing page is already gone or hidden by Suspense at this point.
    return whenHeading(root, (h1) => {
      if (saved !== undefined) window.scrollTo(0, saved);
      const target = h1 ?? root;
      if (!target.hasAttribute('tabindex')) target.tabIndex = -1;
      target.focus({ preventScroll: true });
    });
  }, [location.pathname, location.key, type, main]);
}
