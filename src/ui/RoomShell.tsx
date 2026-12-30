import { useEffect, type ReactNode } from 'react';
import type { RoomId } from '../core/types.js';
import { loadRoomFonts } from './fonts.js';

export interface RoomShellProps {
  room: RoomId;
  title: ReactNode;
  lede?: ReactNode;
  children?: ReactNode;
}

export function RoomShell({ room, title, lede, children }: RoomShellProps) {
  useEffect(() => loadRoomFonts(room), [room]);
  const night = room === 'sanctuary' || room === 'tarot' ? ' night' : '';
  return (
    <div data-room={room} className={`room${night} flex-1`}>
      <div className="mx-auto w-full max-w-page px-4 py-10 sm:px-6 sm:py-14">
        <header className="mb-8 sm:mb-10">
          <h1 tabIndex={-1} className="text-3xl sm:text-4xl">
            {title}
          </h1>
          {lede && <p className="mt-3 max-w-reading text-lg text-on-ground-muted">{lede}</p>}
        </header>
        {children}
      </div>
    </div>
  );
}
