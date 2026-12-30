import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { RoomShell } from '../../ui/RoomShell.js';
import { SegmentedControl } from '../../ui/SegmentedControl.js';
import { SourceList } from '../../ui/SourceList.js';
import { arcanaModern, CATEGORIES, distribution, RANK_ORDER_NOTE, RANKS } from './data.js';
import { Slip } from './Slip.js';
import { sources } from './sources.js';
import type { RankId, Slip as SlipData } from './types.js';
import './styles.css';

const BASE = '/encyclopedia/omikuji';
const slips = arcanaModern.slips;

const matches = (slip: SlipData, needle: string): boolean =>
  [String(slip.number), RANKS[slip.rank].kanji, RANKS[slip.rank].romaji, ...slip.verse, slip.overall, ...Object.values(slip.advice)]
    .join(' ')
    .toLowerCase()
    .includes(needle);

function SlipLink({ slip }: { slip: SlipData }) {
  return (
    <Link to={`${BASE}/${slip.number}`} className="omk-index-link">
      <span className="omk-index-number">{slip.number}</span>
      <span lang="ja" className="omk-index-rank">
        {RANKS[slip.rank].kanji}
      </span>
      <span>{slip.verse[0]}</span>
    </Link>
  );
}

function Entry({ slip }: { slip: SlipData }) {
  const at = slips.indexOf(slip);
  const previous = slips[(at + slips.length - 1) % slips.length] as SlipData;
  const next = slips[(at + 1) % slips.length] as SlipData;
  const related = slips.filter((s) => s.rank === slip.rank && s !== slip).slice(0, 4);
  return (
    <RoomShell room="omikuji" title={`Omikuji slip ${slip.number}`}>
      <div className="omk-room">
        <Slip slip={slip} provenance={arcanaModern.provenance} />
        <nav aria-label="Neighbouring slips" className="flex flex-wrap justify-center gap-x-8 gap-y-2">
          <Link className="text-link min-h-touch py-2" to={`${BASE}/${previous.number}`}>
            Previous: slip {previous.number}
          </Link>
          <Link className="text-link min-h-touch py-2" to={BASE}>
            All slips
          </Link>
          <Link className="text-link min-h-touch py-2" to={`${BASE}/${next.number}`}>
            Next: slip {next.number}
          </Link>
        </nav>
        {related.length > 0 && (
          <section aria-labelledby="omk-related" className="omk-about">
            <h2 id="omk-related">Other {RANKS[slip.rank].kanji} slips</h2>
            <ul className="omk-index">
              {related.map((s) => (
                <li key={s.number}>
                  <SlipLink slip={s} />
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </RoomShell>
  );
}

function Index() {
  const [query, setQuery] = useState('');
  const [rank, setRank] = useState<RankId | 'all'>('all');
  const needle = query.trim().toLowerCase();
  const shown = slips.filter((s) => (rank === 'all' || s.rank === rank) && (!needle || matches(s, needle)));

  return (
    <RoomShell room="omikuji" title="Fortunes and ranks" lede={arcanaModern.provenance}>
      <div className="omk-room">
        <section aria-label="Find a slip" className="omk-finder">
          <label className="block font-bold" htmlFor="omk-search">
            Search the slips
          </label>
          <input id="omk-search" type="search" className="field" value={query} onChange={(e) => setQuery(e.target.value)} />
          <div className="omk-filter">
            <SegmentedControl
              label="Rank"
              value={rank}
              onChange={setRank}
              options={[{ value: 'all' as const, label: 'All' }, ...arcanaModern.ranks.map((r) => ({ value: r.id, label: r.kanji }))]}
            />
          </div>
          <p role="status">
            {shown.length === 0 ? 'No slip matches. Try another word or choose All.' : `${shown.length} of ${slips.length} slips`}
          </p>
          <ul className="omk-index">
            {shown.map((s) => (
              <li key={s.number}>
                <SlipLink slip={s} />
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="omk-ranks" className="omk-about">
          <h2 id="omk-ranks">Ranks in this collection</h2>
          <table className="omk-table">
            <caption>Best first. Each draw picks one of the fifty slips with equal chance.</caption>
            <thead>
              <tr>
                <th scope="col">Rank</th>
                <th scope="col">Reading</th>
                <th scope="col">Slips</th>
              </tr>
            </thead>
            <tbody>
              {distribution(arcanaModern).map(({ rank: r, count }) => (
                <tr key={r.id}>
                  <th scope="row" lang="ja">
                    {r.kanji}
                  </th>
                  <td>
                    {r.romaji}, {r.english}
                  </td>
                  <td>{count}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>{RANK_ORDER_NOTE}</p>
          <h3>The matters a slip speaks to</h3>
          <ul>
            {CATEGORIES.map((c) => (
              <li key={c.id}>
                <span lang="ja">
                  {c.kanji} ({c.kana})
                </span>
                , {c.romaji}: {c.english.toLowerCase()}
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="omk-history" className="omk-about">
          <h2 id="omk-history">History</h2>
          <p>
            The classic temple set is a hundred numbered verses in Chinese, four lines of five characters each. It is
            traditionally credited to the Tendai monk Ryōgen (912–985), known as Ganzan Daishi, and so is called the
            Ganzan Daishi hundred lots, or the Kannon hundred lots. The attribution is a tradition, not a demonstrated
            fact. The verses go back to a Chinese set of the Southern Song period, the Tiānzhú lots, and the monk
            Tenkai helped spread them in the early Edo period.
          </p>
          <p>
            Sensō-ji in Tokyo is well known for how often its visitors draw 凶. The temple says it keeps the old form
            of the lots; the traditional hundred is reported to hold about thirty 凶.
          </p>
          <p>
            Much of the omikuji text sold in Japan today, including slips from vending machines, is the copyright of
            Joshidōsha, a maker in Yamaguchi Prefecture. None of its wording is used here.
          </p>
          <p>
            Visitors often tie an unlucky slip to a rack or a tree within the grounds, to leave the bad fortune behind.
            A good one may be kept or tied. Customs differ, so follow the signs where you are.
          </p>
          <h3>Sources</h3>
          <SourceList ids={[...sources.map((s) => s.id), 'core-reader-tanabe', 'core-strickmann-oracle']} />
        </section>
      </div>
    </RoomShell>
  );
}

export default function OmikujiEncyclopedia() {
  const { entryId } = useParams();
  if (entryId === undefined) return <Index />;
  const slip = slips.find((s) => String(s.number) === entryId);
  if (slip) return <Entry slip={slip} />;
  return (
    <RoomShell room="omikuji" title="No such slip">
      <Link className="text-link" to={BASE}>
        See all {slips.length} slips
      </Link>
    </RoomShell>
  );
}
