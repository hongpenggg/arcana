import { lazy, type ReactNode } from 'react';
import { getDefinition } from '../core/definitions.js';
import { isSystemId } from '../registry.js';
import { EncyclopediaPage, OraclePage } from './SystemPages.js';

const HomePage = lazy(() => import('./home/HomePage.js'));
const LibraryPage = lazy(() => import('./LibraryPage.js'));
const EncyclopediaIndexPage = lazy(() => import('./EncyclopediaIndexPage.js'));
const NotFoundPage = lazy(() => import('./NotFoundPage.js'));
const CrossroadsPage = lazy(() => import('../features/crossroads/CrossroadsPage.js'));
const AtlasPage = lazy(() => import('../features/atlas/AtlasPage.js'));
const SymbolPage = lazy(() => import('../features/atlas/SymbolPage.js'));
const LearnPage = lazy(() => import('../features/learn/LearnPage.js'));
const GuidePage = lazy(() => import('../features/learn/GuidePage.js'));
const QuizzesPage = lazy(() => import('../features/learn/QuizzesPage.js'));
const InterpretPage = lazy(() => import('../features/learn/InterpretPage.js'));
const HistoryPage = lazy(() => import('../features/games/HistoryPage.js'));
const TarocchiPage = lazy(() => import('../features/games/TarocchiPage.js'));
const GrimoirePage = lazy(() => import('../features/grimoire/GrimoirePage.js'));
const EntryPage = lazy(() => import('../features/grimoire/EntryPage.js'));
const DailyPage = lazy(() => import('../features/daily/DailyPage.js'));
const SpreadsPage = lazy(() => import('../features/spreads/SpreadsPage.js'));
const SpreadEditorPage = lazy(() => import('../features/spreads/SpreadEditorPage.js'));
const SourcesPage = lazy(() => import('../features/sources/SourcesPage.js'));

export const ROUTES: { path: string; element: ReactNode }[] = [
  { path: '/', element: <HomePage /> },
  { path: '/oracles', element: <LibraryPage /> },
  { path: '/oracles/:systemId', element: <OraclePage /> },
  { path: '/crossroads', element: <CrossroadsPage /> },
  { path: '/encyclopedia', element: <EncyclopediaIndexPage /> },
  { path: '/encyclopedia/:systemId', element: <EncyclopediaPage /> },
  { path: '/encyclopedia/:systemId/:entryId', element: <EncyclopediaPage /> },
  { path: '/atlas', element: <AtlasPage /> },
  { path: '/atlas/:symbolId', element: <SymbolPage /> },
  { path: '/learn', element: <LearnPage /> },
  { path: '/learn/guide', element: <GuidePage /> },
  { path: '/learn/quizzes', element: <QuizzesPage /> },
  { path: '/learn/interpret', element: <InterpretPage /> },
  { path: '/learn/history', element: <HistoryPage /> },
  { path: '/learn/tarocchi', element: <TarocchiPage /> },
  { path: '/grimoire', element: <GrimoirePage /> },
  { path: '/grimoire/:entryId', element: <EntryPage /> },
  { path: '/daily', element: <DailyPage /> },
  { path: '/spreads', element: <SpreadsPage /> },
  { path: '/spreads/:id', element: <SpreadEditorPage /> },
  { path: '/sources', element: <SourcesPage /> },
  { path: '*', element: <NotFoundPage /> },
];

const TITLES: Record<string, string> = {
  '/': '',
  '/oracles': 'Oracle Library',
  '/crossroads': 'Crossroads',
  '/encyclopedia': 'Encyclopedia',
  '/atlas': 'Symbolism Atlas',
  '/learn': 'Learn and play',
  '/learn/guide': "Beginner's guide",
  '/learn/quizzes': 'Knowledge quizzes',
  '/learn/interpret': 'Practise interpretation',
  '/learn/history': 'History of tarot',
  '/learn/tarocchi': 'Tarocchi',
  '/grimoire': 'My Grimoire',
  '/daily': 'Daily Oracle',
  '/spreads': 'Saved spreads',
  '/sources': 'Sources and credits',
};

export function titleForPath(pathname: string): string {
  const path = pathname.replace(/\/+$/, '') || '/';
  const [first, second] = path.split('/').filter(Boolean);
  let name = TITLES[path];
  if (name === undefined && (first === 'oracles' || first === 'encyclopedia') && isSystemId(second)) {
    const system = getDefinition(second).name;
    name = first === 'oracles' ? system : `${system} encyclopedia`;
  }
  if (name === undefined && first === 'atlas') name = 'Symbolism Atlas';
  if (name === undefined && first === 'grimoire') name = 'Grimoire entry';
  if (name === undefined && first === 'spreads') name = 'Spread editor';
  name ??= 'Page not found';
  return name ? `${name} | Arcana Mystica` : 'Arcana Mystica';
}
