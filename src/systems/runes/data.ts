/**
 * The 24 runes of the Elder Futhark, in four layers kept apart on purpose:
 * the sign and its reconstructed name; the later rune poems; inscriptions and language;
 * and the modern reading, which is Arcana editorial and not ancient.
 *
 * Poem lines in quotation marks are Bruce Dickins's translation of 1915.
 * Stroke coordinates are on a 10 by 16 field and drive both the carving and the reversal rule.
 */

export type Stroke = readonly [number, number, number, number];

export interface Rune {
  id: string;
  glyph: string;
  /** Reconstructed Proto-Germanic; the asterisk marks a form no one wrote down. */
  name: string;
  translit: string;
  sound: string;
  meaning: string;
  aett: 1 | 2 | 3;
  strokes: readonly Stroke[];
  oldEnglish: { name: string; quote: string; note?: string };
  /** Null where the 16-rune Scandinavian row has no matching sign. */
  norwegian: { name: string; quote: string } | null;
  icelandic: { name: string; quote: string } | null;
  laterNote?: string;
  evidence: string;
  modern: { keywords: string; upright: string; reversed: string | null };
}

const s = (...strokes: Stroke[]) => strokes;

export const RUNES: readonly Rune[] = [
  { id: 'fehu', glyph: 'ᚠ', name: '*fehu', translit: 'f', sound: 'f as in fee', meaning: 'cattle, movable wealth', aett: 1,
    strokes: s([3, 1, 3, 15], [3, 6, 8, 1], [3, 10, 8, 5]),
    oldEnglish: { name: 'feoh', quote: 'Wealth is a comfort to all men; yet must every man bestow it freely' },
    norwegian: { name: 'fé', quote: 'Wealth is a source of discord among kinsmen' },
    icelandic: { name: 'fé', quote: 'Source of discord among kinsmen' },
    evidence: 'The word is related to English “fee” and to Latin pecu, cattle: herds were a measure of wealth.',
    modern: { keywords: 'resources, sharing', upright: 'What you have to work with, and the duty to let it circulate.', reversed: 'Grasping or draining: check what you are spending and what you are hoarding.' } },
  { id: 'uruz', glyph: 'ᚢ', name: '*ūruz', translit: 'u', sound: 'u as in rude', meaning: 'aurochs, the wild ox', aett: 1,
    strokes: s([2, 15, 2, 1], [2, 1, 8, 6], [8, 6, 8, 15]),
    oldEnglish: { name: 'ur', quote: 'The aurochs is proud and has great horns' },
    norwegian: { name: 'úr', quote: 'Dross comes from bad iron' },
    icelandic: { name: 'úr', quote: 'Lamentation of the clouds and ruin of the hay-harvest' },
    laterNote: 'The Scandinavian poems use the same short name for different things, slag and drizzle. The aurochs survives only in the English poem.',
    evidence: 'The aurochs, a large wild ox, lived in Europe until the seventeenth century.',
    modern: { keywords: 'vigour, untamed strength', upright: 'Raw stamina and the nerve to begin something physical or demanding.', reversed: 'Strength pushed the wrong way, or worn thin. Rest before forcing.' } },
  { id: 'thurisaz', glyph: 'ᚦ', name: '*þurisaz', translit: 'þ', sound: 'th as in thorn', meaning: 'giant (in the English tradition, thorn)', aett: 1,
    strokes: s([3, 1, 3, 15], [3, 4, 8, 8], [8, 8, 3, 12]),
    oldEnglish: { name: 'thorn', quote: 'The thorn is exceedingly sharp, an evil thing for any knight to touch' },
    norwegian: { name: 'þurs', quote: 'Giant causes anguish to women' },
    icelandic: { name: 'þurs', quote: 'Torture of women and cliff-dweller and husband of a giantess' },
    evidence: 'English borrowed this rune into its Latin-letter alphabet as þ, called thorn; Icelandic still writes it.',
    modern: { keywords: 'obstacle, sharp edge', upright: 'Something that pricks or blocks. Handle it deliberately; it can also guard you.', reversed: 'Lashing out, or walking into a hazard you have already seen.' } },
  { id: 'ansuz', glyph: 'ᚨ', name: '*ansuz', translit: 'a', sound: 'a as in father', meaning: 'one of the gods (Æsir)', aett: 1,
    strokes: s([3, 1, 3, 15], [3, 1, 8, 6], [3, 6, 8, 11]),
    oldEnglish: { name: 'os', quote: 'The mouth is the source of all language, a pillar of wisdom', note: 'The English poem reads the name as Latin os, mouth.' },
    norwegian: { name: 'óss', quote: 'Estuary is the way of most journeys' },
    icelandic: { name: 'óss', quote: 'Aged Gautr and prince of Ásgardr', },
    evidence: 'The Lindholm bone piece from Skåne carries a row of eight of these runes. What the repetition meant is not known.',
    modern: { keywords: 'speech, counsel', upright: 'A message, a conversation or advice worth hearing out.', reversed: 'Crossed wires or persuasive nonsense. Ask what was actually said.' } },
  { id: 'raido', glyph: 'ᚱ', name: '*raidō', translit: 'r', sound: 'rolled r', meaning: 'ride, journey', aett: 1,
    strokes: s([3, 1, 3, 15], [3, 1, 8, 4.5], [8, 4.5, 3, 8], [3, 8, 8, 15]),
    oldEnglish: { name: 'rad', quote: 'Riding seems easy to every warrior while he is indoors' },
    norwegian: { name: 'reið', quote: 'Riding is said to be the worst thing for horses' },
    icelandic: { name: 'reið', quote: 'Joy of the horsemen and speedy journey' },
    evidence: 'The name is related to the English words “ride” and “road”.',
    modern: { keywords: 'travel, direction', upright: 'Movement with a route: a journey, a plan carried through step by step.', reversed: 'Delay, detour or going in circles. Look at the map again.' } },
  { id: 'kaunan', glyph: 'ᚲ', name: '*kaunan', translit: 'k', sound: 'k as in kin', meaning: 'sore or boil; in English tradition, torch', aett: 1,
    strokes: s([7, 3, 3, 8], [3, 8, 7, 13]),
    oldEnglish: { name: 'cen', quote: 'The torch is known to every living man by its pale, bright flame' },
    norwegian: { name: 'kaun', quote: 'Ulcer is fatal to children' },
    icelandic: { name: 'kaun', quote: 'Disease fatal to children' },
    laterNote: 'The traditions disagree outright. Many modern books use a reconstruction *kenaz, torch.',
    evidence: 'In the Elder Futhark this is often a small angle, shorter than its neighbours.',
    modern: { keywords: 'insight, skill', upright: 'A light held close: craft, understanding, something becoming visible.', reversed: 'A sore spot, or working in the dark. Tend it before going on.' } },
  { id: 'gebo', glyph: 'ᚷ', name: '*gebō', translit: 'g', sound: 'g as in gift', meaning: 'gift', aett: 1,
    strokes: s([2, 3, 8, 13], [8, 3, 2, 13]),
    oldEnglish: { name: 'gyfu', quote: 'Generosity brings credit and honour, which support one’s dignity' },
    norwegian: null, icelandic: null,
    evidence: 'The name is the ancestor of the word “gift”. Exchange of gifts bound lords and followers in early Germanic societies.',
    modern: { keywords: 'exchange, partnership', upright: 'Something given and something owed back; a bond between equals.', reversed: null } },
  { id: 'wunjo', glyph: 'ᚹ', name: '*wunjō', translit: 'w', sound: 'w as in win', meaning: 'joy', aett: 1,
    strokes: s([3, 1, 3, 15], [3, 1, 8, 4.5], [8, 4.5, 3, 8]),
    oldEnglish: { name: 'wynn', quote: 'Bliss he enjoys who knows not suffering, sorrow nor anxiety' },
    norwegian: null, icelandic: null,
    evidence: 'English scribes borrowed this rune as the letter wynn, for the sound w, before the double letter replaced it.',
    modern: { keywords: 'ease, fellowship', upright: 'Contentment and good company; a thing that fits.', reversed: 'Joy put off or strained. Notice what is crowding it out.' } },
  { id: 'hagalaz', glyph: 'ᚺ', name: '*haglaz', translit: 'h', sound: 'h as in hail', meaning: 'hail', aett: 2,
    strokes: s([2, 1, 2, 15], [8, 1, 8, 15], [2, 6, 8, 10]),
    oldEnglish: { name: 'haegl', quote: 'Hail is the whitest of grain; it is whirled from the vault of heaven' },
    norwegian: { name: 'hagall', quote: 'Hail is the coldest of grain' },
    icelandic: { name: 'hagall', quote: 'Cold grain and shower of sleet' },
    evidence: 'The maker’s line on the lost golden horn from Gallehus, about 400, begins with this sound: “ek hlewagastiz”.',
    modern: { keywords: 'disruption', upright: 'A sudden interruption from outside. It passes, and it melts to water.', reversed: null } },
  { id: 'naudiz', glyph: 'ᚾ', name: '*naudiz', translit: 'n', sound: 'n as in need', meaning: 'need, constraint', aett: 2,
    strokes: s([5, 1, 5, 15], [2.5, 6, 7.5, 10]),
    oldEnglish: { name: 'nyd', quote: 'Trouble is oppressive to the heart; yet often it proves a source of help' },
    norwegian: { name: 'nauð', quote: 'Constraint gives scant choice' },
    icelandic: { name: 'nauð', quote: 'Grief of the bond-maid and state of oppression' },
    evidence: 'Cognate with English “need”. All three poems treat it as hardship.',
    modern: { keywords: 'necessity, patience', upright: 'A real limit. Work with what it forces you to learn.', reversed: null } },
  { id: 'isaz', glyph: 'ᛁ', name: '*īsaz', translit: 'i', sound: 'i as in machine', meaning: 'ice', aett: 2,
    strokes: s([5, 1, 5, 15]),
    oldEnglish: { name: 'is', quote: 'Ice is very cold and immeasurably slippery; it glistens as clear as glass' },
    norwegian: { name: 'íss', quote: 'Ice we call the broad bridge' },
    icelandic: { name: 'íss', quote: 'Bark of rivers and roof of the wave' },
    evidence: 'A single upright stave, the simplest sign in the row.',
    modern: { keywords: 'stillness, standstill', upright: 'Things are frozen. Hold position, and tread carefully where it looks solid.', reversed: null } },
  { id: 'jera', glyph: 'ᛃ', name: '*jēra', translit: 'j', sound: 'y as in year', meaning: 'year, good harvest', aett: 2,
    strokes: s([4, 2, 1.5, 6], [1.5, 6, 4, 10], [6, 6, 8.5, 10], [8.5, 10, 6, 14]),
    oldEnglish: { name: 'ger', quote: 'Summer is a joy to men, when God, the holy King of Heaven, suffers the earth to bring forth shining fruits' },
    norwegian: { name: 'ár', quote: 'Plenty is a boon to men' },
    icelandic: { name: 'ár', quote: 'Boon to men and good summer and thriving crops' },
    evidence: 'On the Stentoften stone in Blekinge a single j-rune appears to stand for its whole name, in a line usually read as saying that Haþuwulf gave a good year.',
    modern: { keywords: 'season, harvest', upright: 'Results in their own time, following from what was sown.', reversed: null } },
  { id: 'eihwaz', glyph: 'ᛇ', name: '*eihwaz', translit: 'ï', sound: 'uncertain; a front vowel', meaning: 'yew', aett: 2,
    strokes: s([5, 2, 5, 14], [5, 2, 8, 5], [5, 14, 2, 11]),
    oldEnglish: { name: 'eoh', quote: 'The yew is a tree with rough bark, hard and fast in the earth' },
    norwegian: null, icelandic: null,
    laterNote: 'The Scandinavian poems have a yew stanza, ýr, but it belongs to a different sign.',
    evidence: 'Its sound value is one of the open questions of runic study.',
    modern: { keywords: 'endurance, roots', upright: 'Staying power through a long season; what holds when things are bare.', reversed: null } },
  { id: 'perthro', glyph: 'ᛈ', name: '*perþō', translit: 'p', sound: 'p as in pin', meaning: 'unknown', aett: 2,
    strokes: s([2, 1, 2, 15], [2, 1, 5, 4], [5, 4, 8, 1], [2, 15, 5, 12], [5, 12, 8, 15]),
    oldEnglish: { name: 'peorð', quote: 'Peorth is a source of recreation and amusement to the great' },
    norwegian: null, icelandic: null,
    evidence: 'No one knows what the name meant. Suggestions such as a gaming piece or dice cup are guesses from the English stanza.',
    modern: { keywords: 'chance, the undisclosed', upright: 'Something not yet shown. Play, luck and what you cannot control.', reversed: 'A secret that weighs, or a gamble you are not admitting to.' } },
  { id: 'algiz', glyph: 'ᛉ', name: '*algiz', translit: 'z', sound: 'z, later a kind of r', meaning: 'uncertain; perhaps elk, or protection', aett: 2,
    strokes: s([5, 1, 5, 15], [5, 8, 1, 2], [5, 8, 9, 2]),
    oldEnglish: { name: 'eolhx', quote: 'The Eolh-sedge is mostly to be found in a marsh; it grows in the water and makes a ghastly wound' },
    norwegian: null, icelandic: null,
    laterNote: 'The sign continues, inverted, in the Scandinavian row under the name ýr, yew. That stanza is not about this name.',
    evidence: 'The original name is lost; *algiz is a reconstruction and not a secure one. The sound never began a word.',
    modern: { keywords: 'guard, alertness', upright: 'Look up and take care: a boundary worth keeping.', reversed: 'Guard down, or so defended that nothing gets in.' } },
  { id: 'sowilo', glyph: 'ᛊ', name: '*sōwilō', translit: 's', sound: 's as in sun', meaning: 'sun', aett: 2,
    strokes: s([7, 1, 3, 6], [3, 6, 7, 10], [7, 10, 3, 15]),
    oldEnglish: { name: 'sigel', quote: 'The sun is ever a joy in the hopes of seafarers' },
    norwegian: { name: 'sól', quote: 'Sun is the light of the world' },
    icelandic: { name: 'sól', quote: 'Shield of the clouds and shining ray and destroyer of ice' },
    evidence: 'Related to Latin sol. A doubled form of this rune was made into an SS badge in the twentieth century; see the history page.',
    modern: { keywords: 'clarity, success', upright: 'Warmth and direction; the way becomes visible.', reversed: null } },
  { id: 'tiwaz', glyph: 'ᛏ', name: '*tīwaz', translit: 't', sound: 't as in Tuesday', meaning: 'the god Tiw, Týr', aett: 3,
    strokes: s([5, 1, 5, 15], [5, 1, 1.5, 6], [5, 1, 8.5, 6]),
    oldEnglish: { name: 'tir', quote: 'Tiw is a guiding star; well does it keep faith with princes' },
    norwegian: { name: 'týr', quote: 'Tyr is a one-handed god' },
    icelandic: { name: 'týr', quote: 'God with one hand and leavings of the wolf' },
    evidence: 'The Kylver stone on Gotland ends its row with a tree-like stack of branches, often read as repeated t-runes.',
    modern: { keywords: 'fairness, commitment', upright: 'Keeping your word even at a cost; the just course.', reversed: 'A lopsided bargain, or a promise wavering.' } },
  { id: 'berkanan', glyph: 'ᛒ', name: '*berkanan', translit: 'b', sound: 'b as in birch', meaning: 'birch twig', aett: 3,
    strokes: s([3, 1, 3, 15], [3, 1, 8, 4.5], [8, 4.5, 3, 8], [3, 8, 8, 11.5], [8, 11.5, 3, 15]),
    oldEnglish: { name: 'beorc', quote: 'The poplar bears no fruit; yet without seed it brings forth suckers', note: 'Dickins translates beorc as poplar.' },
    norwegian: { name: 'bjarkan', quote: 'Birch has the greenest leaves of any shrub' },
    icelandic: { name: 'bjarkan', quote: 'Leafy twig and little tree and fresh young shrub' },
    evidence: 'On the Kylver stone, about 400, this rune is cut mirror-wise compared with later use.',
    modern: { keywords: 'growth, care', upright: 'New growth that needs shelter: a beginning to nurse.', reversed: 'Stunted or smothered growth; too much or too little tending.' } },
  { id: 'ehwaz', glyph: 'ᛖ', name: '*ehwaz', translit: 'e', sound: 'e as in café', meaning: 'horse', aett: 3,
    strokes: s([2, 15, 2, 1], [2, 1, 5, 5], [5, 5, 8, 1], [8, 1, 8, 15]),
    oldEnglish: { name: 'eh', quote: 'The horse is a joy to princes in the presence of warriors' },
    norwegian: null, icelandic: null,
    evidence: 'Related to Latin equus. Tacitus reports that some Germanic peoples took omens from sacred horses.',
    modern: { keywords: 'trust, teamwork', upright: 'Partnership that carries you further than you could walk.', reversed: 'Out of step with a partner, or restless with nowhere to go.' } },
  { id: 'mannaz', glyph: 'ᛗ', name: '*mannaz', translit: 'm', sound: 'm as in man', meaning: 'human being', aett: 3,
    strokes: s([2, 1, 2, 15], [8, 1, 8, 15], [2, 1, 8, 7], [8, 1, 2, 7]),
    oldEnglish: { name: 'mann', quote: 'The joyous man is dear to his kinsmen; yet every man is doomed to fail his fellow' },
    norwegian: { name: 'maðr', quote: 'Man is an augmentation of the dust' },
    icelandic: { name: 'maðr', quote: 'Delight of man and augmentation of the earth' },
    evidence: 'Like the j-rune elsewhere, the m-rune is used in later manuscripts as shorthand for its own name.',
    modern: { keywords: 'self and others', upright: 'Your place among people; ask for and offer help.', reversed: 'Isolation, or seeing only your own side.' } },
  { id: 'laguz', glyph: 'ᛚ', name: '*laguz', translit: 'l', sound: 'l as in lake', meaning: 'water, lake', aett: 3,
    strokes: s([4, 15, 4, 1], [4, 1, 8, 6]),
    oldEnglish: { name: 'lagu', quote: 'The ocean seems interminable to men, if they venture on the rolling bark' },
    norwegian: { name: 'lögr', quote: 'A waterfall is a River which falls from a mountain-side' },
    icelandic: { name: 'lögr', quote: 'Eddying stream and broad geysir and land of the fish' },
    evidence: 'Related to Latin lacus and Gaelic loch. A leek-word, laukaz, often written on bracteates, also begins with this rune.',
    modern: { keywords: 'feeling, flux', upright: 'Deep water: intuition, emotion, going with a current you respect.', reversed: 'Out of your depth, or ignoring what you feel.' } },
  { id: 'ingwaz', glyph: 'ᛜ', name: '*ingwaz', translit: 'ŋ', sound: 'ng as in sing', meaning: 'the god or hero Ing', aett: 3,
    strokes: s([5, 4, 8.5, 8], [8.5, 8, 5, 12], [5, 12, 1.5, 8], [1.5, 8, 5, 4]),
    oldEnglish: { name: 'ing', quote: 'Ing was first seen by men among the East-Danes' },
    norwegian: null, icelandic: null,
    evidence: 'Tacitus names a group of Germanic peoples the Ingaevones, a name often linked to the same figure.',
    modern: { keywords: 'gestation, completion', upright: 'Something stored up and ripening; close one stage before the next.', reversed: null } },
  { id: 'dagaz', glyph: 'ᛞ', name: '*dagaz', translit: 'd', sound: 'd as in day', meaning: 'day', aett: 3,
    strokes: s([1.5, 3, 1.5, 13], [8.5, 3, 8.5, 13], [1.5, 3, 8.5, 13], [8.5, 3, 1.5, 13]),
    oldEnglish: { name: 'dæg', quote: 'Day, the glorious light of the Creator, is sent by the Lord' },
    norwegian: null, icelandic: null,
    evidence: 'The order of the last two runes varies: the Kylver stone ends with d then o, the Vadstena bracteate with o then d.',
    modern: { keywords: 'daybreak, turning point', upright: 'A change of light: what was unclear can now be seen.', reversed: null } },
  { id: 'othala', glyph: 'ᛟ', name: '*ōþala', translit: 'o', sound: 'o as in home', meaning: 'inherited land, homestead', aett: 3,
    strokes: s([5, 2, 8.5, 6], [8.5, 6, 2, 15], [5, 2, 1.5, 6], [1.5, 6, 8, 15]),
    oldEnglish: { name: 'ethel', quote: 'An estate is very dear to every man' },
    norwegian: null, icelandic: null,
    evidence: 'Related to Old Norse óðal, family land; udal tenure in Orkney and Shetland keeps the word. Nazi and later racist groups have misused this rune; see the history page.',
    modern: { keywords: 'home, inheritance', upright: 'What you have been handed and what you keep up: home, family, roots.', reversed: 'A quarrel over belonging, or an inheritance that no longer serves.' } },
];

export const runeById = new Map(RUNES.map((rune) => [rune.id, rune]));

export const AETT_NAMES = ['First ætt', 'Second ætt', 'Third ætt'] as const;

/** True when turning the stave end for end gives back the same carving. */
export function looksSameReversed(rune: Rune): boolean {
  const line = (a: number, b: number, c: number, d: number) => [`${a},${b}`, `${c},${d}`].sort().join(' ');
  const upright = new Set(rune.strokes.map(([a, b, c, d]) => line(a, b, c, d)));
  return rune.strokes.every(([a, b, c, d]) => upright.has(line(10 - a, 16 - b, 10 - c, 16 - d)));
}

export const NOT_REVERSIBLE: readonly string[] = RUNES.filter(looksSameReversed).map((r) => r.id);
