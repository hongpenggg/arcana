/** Arcana editorial: a short history of tarot, with the sources behind each passage. */

export interface Chapter {
  when: string;
  title: string;
  paragraphs: string[];
  sourceIds: string[];
  /** Card ids shown beside the chapter, with a caption saying what they illustrate. */
  cards?: { ids: string[]; caption: string };
}

export const CHAPTERS: Chapter[] = [
  {
    when: '1440s',
    title: 'A new suit in northern Italy',
    paragraphs: [
      'The first records of tarot date from the 1440s, in the courts and towns of northern Italy: Milan, Ferrara, Florence and Bologna. One of the earliest is a Florentine notary’s note of 1440 about two packs passed to Sigismondo Malatesta.',
      'These were playing cards. To the ordinary four suits of cups, coins, swords and batons, someone added a set of picture cards and a Fool.',
    ],
    sourceIds: ['core-dummett-game', 'games-met', 'games-wiki-minchiate'],
  },
  {
    when: 'The first trumps',
    title: 'Trionfi, the triumphs',
    paragraphs: [
      'The pack was called carte da trionfi, cards of triumphs, and the extra cards trionfi, the source of the English word trump. Their job was mechanical and new: a permanent suit that beats the others.',
      'An earlier experiment is known only from a description. Between about 1418 and 1425 Martiano da Tortona described a pack made for Duke Filippo Maria Visconti with sixteen trumps showing Roman gods.',
    ],
    sourceIds: ['core-dummett-game', 'core-wicked-pack', 'games-wiki-games'],
    cards: { ids: ['major-7', 'major-10', 'major-13'], caption: 'The Chariot, the Wheel and Death, in a later French design.' },
  },
  {
    when: 'About 1450',
    title: 'The Visconti-Sforza cards',
    paragraphs: [
      'The oldest substantial survivors are hand-painted, gilded cards made for the ruling family of Milan. The best known set is divided mainly between the Morgan Library in New York and the Accademia Carrara in Bergamo.',
      'They are luxury objects, not the cheap printed packs most players would have handled, which have largely perished.',
    ],
    sourceIds: ['games-morgan', 'games-met', 'games-vam'],
  },
  {
    when: '1500s and 1600s',
    title: 'Local packs: Minchiate and Tarocchino',
    paragraphs: [
      'Towns did not agree on the order of the trumps, and some changed the pack itself. Florence grew it to 97 cards with twenty more trumps, including the signs of the zodiac and the elements. The game, first called germini, was recorded by 1506 and became known as Minchiate.',
      'Bologna went the other way, dropping low cards to make the 62-card Tarocchino. Bolognese players still use it.',
    ],
    sourceIds: ['games-wiki-minchiate', 'games-wiki-tarocchini', 'core-dummett-game'],
  },
  {
    when: 'After 1499',
    title: 'France and Switzerland',
    paragraphs: [
      'During the Italian Wars the French took Milan, and the game travelled with soldiers and traders into France and Switzerland. French card makers settled on the pattern now called the Tarot de Marseille. That name is much later: the historian Romain Merlin used it in 1856.',
    ],
    sourceIds: ['core-dummett-game', 'games-wiki-games'],
    cards: { ids: ['major-1', 'major-19', 'major-21'], caption: 'The Magician, the Sun and the World in the Marseilles pattern.' },
  },
  {
    when: '1700s',
    title: 'Tarock in Germany and beyond',
    paragraphs: [
      'In the eighteenth century tarot was one of Europe’s popular card games. In German-speaking lands it was Tarock, and card makers felt free to replace the old allegories. From about 1740, packs with animal trumps appeared in Strasbourg, Germany and Belgium.',
      'Later packs with French suits (hearts, spades and so on) carried town views and scenes of daily life on the trumps. To a player only the number matters.',
    ],
    sourceIds: ['games-wiki-animal', 'games-wiki-games', 'core-dummett-game'],
  },
  {
    when: '1781 to 1791',
    title: 'Egypt, invented in Paris',
    paragraphs: [
      'In 1781 Antoine Court de Gébelin printed the claim that tarot preserved the wisdom of ancient Egypt. There was no evidence for it, and there is none now.',
      'Jean-Baptiste Alliette, writing as Etteilla, had already published on fortune-telling with ordinary cards in 1770. He took up the Egyptian story, taught divination with tarot, and around 1789 issued a pack made for that purpose.',
    ],
    sourceIds: ['core-wicked-pack', 'games-farley'],
  },
  {
    when: '1854 to 1856',
    title: 'Éliphas Lévi and the Hebrew letters',
    paragraphs: [
      'In Dogme et rituel de la haute magie, Éliphas Lévi tied the twenty-two trumps to the twenty-two letters of the Hebrew alphabet and so to Kabbalah. This was his own system, and it shaped much occult writing afterwards.',
    ],
    sourceIds: ['core-wicked-pack', 'games-farley'],
  },
  {
    when: '1888 onwards',
    title: 'The Golden Dawn',
    paragraphs: [
      'The Hermetic Order of the Golden Dawn, founded in London in 1888, built the cards into its teaching, matching them with astrology and Kabbalah in its own arrangement.',
    ],
    sourceIds: ['core-wicked-pack', 'games-farley'],
  },
  {
    when: '1909',
    title: 'The Rider-Waite-Smith pack',
    paragraphs: [
      'William Rider and Son of London published a pack designed by Arthur Edward Waite and drawn by Pamela Colman Smith, both members of the Golden Dawn. Smith gave the numbered suit cards full scenes, which made them far easier to read, and Waite swapped Strength and Justice to suit the astrology.',
      'Most tarot meanings met today, including many in this app, descend from this modern turn and not from the fifteenth century.',
    ],
    sourceIds: ['core-waite-key', 'games-farley'],
  },
  {
    when: 'Today',
    title: 'The game is still played',
    paragraphs: [
      'French Tarot is one of France’s favourite card games. Austria has its Tarock family, above all Königrufen, with national and international tournaments. Hungary plays its own tarokk.',
      'Smaller traditions continue in Bologna, Piedmont and Sicily, in the Swiss canton of Graubünden (Troccas), and in south-west Germany (Cego). The practice table here plays one of the Piedmontese games, Scarto.',
    ],
    sourceIds: ['games-wiki-games', 'games-wiki-tarocchini', 'games-wiki-scarto'],
  },
];
