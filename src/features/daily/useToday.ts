/** Today's local date, which changes at local midnight even if the page stays open. */
import { useEffect, useState } from 'react';
import { localDate } from '../../storage/entries.js';

function msToMidnight(now: Date): number {
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  return next.getTime() - now.getTime();
}

export function useToday(): string {
  const [today, setToday] = useState(() => localDate());
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const check = () => {
      clearTimeout(timer);
      setToday(localDate());
      timer = setTimeout(check, msToMidnight(new Date()) + 50);
    };
    check();
    // Timers stall while a device sleeps, so look again when the page comes back.
    document.addEventListener('visibilitychange', check);
    window.addEventListener('focus', check);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', check);
      window.removeEventListener('focus', check);
    };
  }, []);
  return today;
}
