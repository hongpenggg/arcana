import { useState } from 'react';
import { Link } from 'react-router';
import { RoomShell } from '../../ui/RoomShell.js';
import { SegmentedControl } from '../../ui/SegmentedControl.js';
import { SourceList } from '../../ui/SourceList.js';
import { artFor } from './art.js';
import { Practice } from './Practice.js';
import { Tutorial } from './Tutorial.js';
import { makeCard } from './scarto/cards.js';
import './games.css';

export default function TarocchiPage() {
  const [view, setView] = useState<'learn' | 'play'>('learn');
  return (
    <RoomShell
      room="games"
      title="Scarto, a tarot game"
      lede="A three-player trick-taking game from Piedmont, played here against two computer players. No fortunes are told at this table."
    >
      <p className="mb-6 max-w-reading">
        These are the rules of Scarto as summarised in Wikipedia’s article “Scarto”, which cites Michael Dummett’s The Game of
        Tarot (1980). It is one regional game among many, not the way tarot was played everywhere or at its beginnings.{' '}
        <Link className="text-link" to="/learn/history">
          Read the history of tarot
        </Link>
        .
      </p>
      <div className="mb-8">
        <SegmentedControl
          label="At the table"
          hideLabel
          value={view}
          onChange={setView}
          options={[
            { value: 'learn', label: 'Learn the rules' },
            { value: 'play', label: 'Play a practice hand' },
          ]}
        />
      </div>
      {view === 'learn' ? <Tutorial onPractise={() => setView('play')} /> : <Practice />}
      <details className="mt-12 max-w-reading">
        <summary className="min-h-touch cursor-pointer py-2 font-display text-xl">Rules source and what this version simplifies</summary>
        <ul className="mb-6 mt-3 list-disc space-y-2 pl-5">
          <li>The source does not say how cards are dealt out. Here the pack is shuffled and each player gets 25 at once.</li>
          <li>It does not say who deals first. Here the left player does, so you lead the first hand.</li>
          <li>It gives no special rule for the Fool in the last trick, so its player keeps it then too.</li>
          <li>You cannot make an illegal play, so there are no penalties for one.</li>
          <li>The loser traditionally pays the winners with a drink. No stakes are kept here.</li>
          <li>
            {artFor(makeCard('trumps', 1))
              ? 'The pictures are from a Tarot de Marseille pack'
              : 'The card faces are simple drawings made for this app, with trump names from the Marseilles pattern'}
            , not the Piedmontese pack the game is usually played with.
          </li>
          <li>The computer players follow a few fixed habits and see only their own cards and the cards already played.</li>
        </ul>
        <SourceList ids={['games-wiki-scarto', 'games-dummett-mcleod', 'core-dummett-game']} />
      </details>
    </RoomShell>
  );
}
