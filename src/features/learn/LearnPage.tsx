import { Link } from 'react-router';
import { RoomShell } from '../../ui/RoomShell.js';

const PLACES: { to: string; title: string; text: string }[] = [
  { to: '/learn/guide', title: 'Beginner’s guide', text: 'What these systems are, how to read well, tarot basics and the honest limits.' },
  { to: '/learn/quizzes', title: 'Knowledge quizzes', text: 'Cards, figures and history, with every answer explained.' },
  { to: '/learn/interpret', title: 'Read it yourself', text: 'Lay a small spread, write your own reading, then compare.' },
  { to: '/learn/history', title: 'History of tarot', text: 'From a card game in Italy to the occult decks, with sources.' },
  { to: '/learn/tarocchi', title: 'Play Scarto', text: 'Learn the trick-taking game that tarot cards were made for.' },
];

export default function LearnPage() {
  return (
    <RoomShell room="atlas" title="Learn and play" lede="Take your time. Nothing here counts your readings or keeps a streak.">
      <ul className="max-w-3xl divide-y divide-rule border-y border-rule">
        {PLACES.map((p) => (
          <li key={p.to}>
            <Link to={p.to} className="group grid gap-x-6 py-5 sm:grid-cols-[15rem_1fr] sm:items-baseline">
              <h2 className="text-2xl text-accent underline decoration-1 underline-offset-4 group-hover:decoration-2">{p.title}</h2>
              <p className="max-w-reading">{p.text}</p>
            </Link>
          </li>
        ))}
      </ul>
    </RoomShell>
  );
}
