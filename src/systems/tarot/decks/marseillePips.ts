import { ROMAN } from './roman.js';
import type { DeckCard } from './types.js';

type Row = [upright: string, reversed: string, up: string, rv: string, visual: string];
type SuitId = 'wands' | 'cups' | 'swords' | 'pentacles';

const SUIT_TITLE: Record<SuitId, string> = { wands: 'Bâtons', cups: 'Coupes', swords: 'Épées', pentacles: 'Deniers' };

const RANK_TITLE = ['As', 'Deux', 'Trois', 'Quatre', 'Cinq', 'Six', 'Sept', 'Huit', 'Neuf', 'Dix', 'Valet', 'Cavalier', 'Reine', 'Roi'];

const NUMBER_IDEA = [
  'the seed of the suit', 'gathering and pairing', 'a first outcome', 'stability', 'a new element breaking in',
  'harmony and exchange', 'an advance or a test', 'ordering', 'a threshold before completion', 'fullness and turning over',
  'the learner and messenger', 'the suit on the move', 'inner command of the suit', 'outward command of the suit',
];

const SUIT_IDEA: Record<SuitId, string> = {
  wands: 'Bâtons: work, effort and growth',
  cups: 'Coupes: feeling and relationships',
  swords: 'Épées: thought, conflict and decision',
  pentacles: 'Deniers: body, money and exchange',
};

const rows: Record<SuitId, Row[]> = {
  wands: [
    ['Raw drive is available. Put it to one job.', 'Energy misfires or has nowhere to go.', 'vigour, raw drive', 'impotence, misfire', 'A hand grips a rough green club, with small leaf shapes falling around it.'],
    ['Strength is being stored and aimed before use.', 'Planning has replaced doing.', 'accumulating force, intent', 'holding back effort, inertia', 'Two batons cross in the middle among leaves.'],
    ['The first shoot of real work appears.', 'Early effort scatters.', 'first enterprise, sprouting', 'premature launch, scattering', 'Two crossed batons with a third standing upright through them.'],
    ['A reliable routine or structure supports the labour.', 'The framework has become a cage for effort.', 'steady work, framework', 'routine grind, stiffness', 'Four crossed batons form a lattice with a flower at each side.'],
    ['A new aim cuts into the routine and asks for courage.', 'A disruption is resented or avoided.', 'fresh ambition, interruption', 'forced change, resistance to novelty', 'A single upright baton pierces a lattice of four.'],
    ['Effort finds its rhythm and brings others along.', 'Coasting on what used to work.', 'good rhythm, shared labour', 'complacent effort', 'Six batons interlace with flowers at the sides.'],
    ['Press forward; a test of stamina is worth passing.', 'Overextension, or nerve fails at the test.', 'bold advance, stamina', 'overextension, faltering nerve', 'A lattice of six batons with a seventh upright in the middle.'],
    ['Sort, prune and organise the work until it runs cleanly.', 'Bureaucracy slows everything.', 'organised effort, pruning', 'red tape, clogged work', 'Eight batons woven into a tight lattice.'],
    ['One more decision stands between the work and its end.', 'Fear of finishing keeps the job open.', 'final threshold, seasoned strength', 'reluctance to finish', 'Eight interlaced batons with a ninth upright.'],
    ['The load is complete and ready to be handed on or changed.', 'Carrying more than the job needs.', 'full load, handover', 'overload, refusing to delegate', 'Two upright batons laid across a lattice of eight.'],
    ['A newcomer to the craft, willing and watchful.', 'Unsure where to start, or all eagerness.', 'apprentice effort', 'hesitant beginner', 'A young man stands holding a heavy club planted on the ground.'],
    ['Work travels: a move, a project on the road.', 'A detour or a stop halfway.', 'relocation, drive in motion', 'detour, stalled errand', 'A mounted man rides holding a large club.'],
    ['She sustains energy and knows what it is for.', 'Possessive of her projects.', 'creative stamina', 'territorial temper', 'A crowned woman sits holding a club that rests against her.'],
    ['Directs effort with experience.', 'Drives people too hard.', 'master of works, direction', 'taskmaster', 'A crowned man sits holding a tall, worked staff.'],
  ],
  cups: [
    ['A full heart or a new bond to fill with care.', 'Feeling sealed up or spilling everywhere.', 'full heart, sacred vessel', 'sealed or spilt feeling', 'One large ornate cup with a spired lid fills the card.'],
    ['Two people or two feelings come into accord.', 'A pairing that mirrors more than it meets.', 'accord, meeting', 'mismatched pairing', 'Two cups below a flowering stem with two fish-like heads.'],
    ['Affection finds expression and company.', 'Too many in the confidence.', 'affection shared, merriment', 'gossip, crowding', 'Three cups framed by curling leaves.'],
    ['A settled tie, comfortable and dependable.', 'Comfort turning to boredom.', 'emotional security', 'stale comfort', 'Four cups in two pairs with a flowering stem between.'],
    ['Something new stirs the settled feeling: a visitor, an ideal.', 'Disappointment in an ideal.', 'new passion, awakening', 'letdown, shaken faith', 'Four cups at the corners around a fifth in the middle.'],
    ['Warm reciprocity and pleasant memory.', 'Living on sweet recollection.', 'tenderness, reciprocity', 'sentimentality', 'Six cups in two columns divided by leaves.'],
    ['Feeling reaches beyond itself toward what it values.', 'Idealising what cannot answer.', 'devotion, aspiration', 'infatuation', 'Seven cups arranged among flowering vines.'],
    ['Quiet regulation: let emotions find their level.', 'Flatness from too much control.', 'calm, even temper', 'numbed feeling', 'Eight cups in rows with blossoms between.'],
    ['A feeling ripens and asks to move on.', 'Clinging to a finished chapter.', 'maturity, moving on', 'lingering attachment', 'Nine cups in three rows of three.'],
    ['Affection overflows into family or community.', 'Obligations of love grow heavy.', 'overflow, belonging', 'surfeit, smothering ties', 'Nine cups beneath a tenth, larger cup laid on its side.'],
    ['A shy offer or first confidence.', 'Sulks, or an offer withdrawn.', 'timid offer', 'sulkiness', 'A young man walks holding an open cup, a cloth over one arm.'],
    ['An invitation is carried toward you.', 'Charm without delivery.', 'approach, courtship', 'flattery', 'A mounted man rides holding a cup out before him.'],
    ['Deep attention to what others feel.', 'Lost in her own reflections.', 'contemplation, care', 'withdrawn brooding', 'A crowned woman holds a large closed cup and a short blade.'],
    ['Generous, seasoned heart with a sense of measure.', 'Guarded or two-faced in feeling.', 'seasoned kindness', 'veiled motive', 'A crowned man sits holding a cup, glancing aside.'],
  ],
  swords: [
    ['A decision or idea arrives with full force.', 'Force without judgement.', 'decisive idea', 'brute argument', 'A hand holds a sword whose point passes through a crown with hanging branches.'],
    ['Thoughts weigh in private before any move.', 'Mulling that goes nowhere.', 'private deliberation', 'circular thinking', 'Two curved blades frame a single flower.'],
    ['A first clear cut: the analysis begins to divide things.', 'A clumsy cut that wounds.', 'first distinction, incision', 'clumsy criticism', 'One straight sword between two curved blades.'],
    ['A position is established and defensible.', 'Entrenched opinion.', 'firm position, truce', 'closed mind', 'Four curved blades enclose a flower.'],
    ['A new argument breaks the pattern.', 'Provocation for its own sake.', 'challenge, new premise', 'quarrel picked', 'A straight sword rises through four curved blades.'],
    ['Reasoning turns supple and finds terms.', 'Clever talk that avoids the point.', 'fluent reason, settlement', 'evasive cleverness', 'Six curved blades around a flower.'],
    ['Take the initiative with a considered strike.', 'Aggression mistaken for courage.', 'resolve, tactical push', 'rash attack', 'A straight sword among six curved blades.'],
    ['Discipline the mind; rules and order help.', 'Overthinking ties itself in knots.', 'mental discipline', 'paralysing analysis', 'Eight curved blades form a closed oval around a flower.'],
    ['Clear away the last doubt before concluding.', 'Doubt that reopens everything.', 'refinement, last doubt', 'nagging suspicion', 'A straight sword within an oval of eight blades.'],
    ['An idea is finished; the thinking must become something else.', 'Holding to an argument that is over.', 'end of a line of thought', 'flogging a dead quarrel', 'Two straight swords cross inside an oval of curved blades.'],
    ['A sharp student, watching and testing.', 'Restless suspicion.', 'keen observer', 'jumpiness', 'A young man stands with a sword raised, a sheath nearby.'],
    ['A swift move to resolve or confront.', 'Charging before the facts are in.', 'swift confrontation', 'headlong charge', 'A mounted man rides a lively horse with sword raised.'],
    ['Independent mind that sees through pretence.', 'Severity kept too long.', 'lucid independence', 'hard-heartedness', 'A crowned woman sits holding a sword upright, a hand at her waist.'],
    ['Judges and decides with mastery of the matter.', 'Rule by intimidation.', 'arbiter, expertise', 'tyrannical logic', 'A crowned man in armour sits holding a sword and a sheath.'],
  ],
  pentacles: [
    ['A concrete chance or sum to start with.', 'The means are there but idle.', 'capital, concrete chance', 'idle means', 'One large flowered coin with leafy stems around it.'],
    ['Exchange begins: a deal, a partnership, a flow.', 'Money or time going round in circles.', 'circulation, contract', 'loose dealings', 'Two coins linked by a looping ribbon that bears lettering.'],
    ['First tangible product of shared work.', 'Uneven shares in the result.', 'first yield', 'lopsided split', 'Three coins set in curling foliage.'],
    ['A secure reserve and a defined boundary.', 'Guarding what should be used.', 'reserve, solvency', 'tight fist', 'Four coins at the corners around a central shield.'],
    ['A new venture or cost enters the accounts.', 'An unplanned expense unsettles.', 'new investment', 'surprise cost', 'Four coins around a fifth at the centre.'],
    ['Fair give and take; bodily ease.', 'Favours that are never repaid.', 'mutual benefit', 'unpaid favours', 'Six coins in two columns amid leaves.'],
    ['Put resources to work and accept a measured risk.', 'A gamble dressed as a plan.', 'calculated risk', 'speculation', 'Seven coins, three above and four below, with flowering stems.'],
    ['Careful accounting and steady production.', 'Counting replaces living.', 'bookkeeping, method', 'penny-pinching', 'Eight coins in two columns of four.'],
    ['A stage of prosperity that invites a wider move.', 'Afraid to risk a good position.', 'consolidated gain', 'timid wealth', 'Nine coins in two groups of four around one in the middle.'],
    ['A cycle of means completes and becomes something new.', 'Excess that needs sharing out.', 'completed cycle, succession', 'hoarded surplus', 'Ten coins in rows, with leaves among them.'],
    ['Learning the value of things by handling them.', 'Careless with what is entrusted.', 'first wages, attention to value', 'careless hands', 'A young man holds up one coin while another lies on the ground.'],
    ['Goods or services on the move.', 'Delivery delayed or deal adrift.', 'trade in transit', 'late payment', 'A mounted man gazes at a coin that floats before him.'],
    ['Looks after body and household wisely.', 'Comfort bought at the cost of liveliness.', 'husbandry, bodily care', 'indulgence', 'A crowned woman sits holding up a large coin and a sceptre.'],
    ['Seasoned manager of goods.', 'Everything has a price.', 'proprietor, sound finance', 'mercenary view', 'A crowned man sits cross-legged holding up a coin.'],
  ],
};

export const marseillePips: DeckCard[] = (Object.keys(rows) as SuitId[]).flatMap((suit) =>
  rows[suit].map(([upright, reversed, up, rv, visual], i): DeckCard => ({
    id: `${suit}-${i + 1}`,
    title: suit === 'swords' ? `${RANK_TITLE[i]} d’Épées` : `${RANK_TITLE[i]} de ${SUIT_TITLE[suit]}`,
    numeral: i < 10 ? (ROMAN[i + 1] as string) : '',
    keywords: { upright: up.split(', '), reversed: rv.split(', ') },
    upright,
    reversed,
    visual,
    symbolism: `${SUIT_IDEA[suit]}. Here ${NUMBER_IDEA[i]}.`,
    note:
      i < 10
        ? 'A pip card: the picture is an arrangement of suit objects, so the reading comes from number and suit.'
        : 'A court card, read from its rank, its suit and the way the figure holds the suit object.',
  })),
);
