/**
 * The 64 hexagrams: identity and structure only. Generated from the zh.wikisource headings
 * (names, simplified forms, upper and lower trigrams), Legge's headings (his romanisation)
 * and the short English titles in common modern use. No long text here: this file is eager.
 */

export interface Trigram {
  id: 'qian' | 'dui' | 'li' | 'zhen' | 'xun' | 'kan' | 'gen' | 'kun';
  /** Bottom line first; '1' solid, '0' broken. */
  lines: string;
  symbol: string;
  chinese: string;
  pinyin: string;
  image: string;
  imageZh: string;
  quality: string;
}

export const trigrams: readonly Trigram[] = [
  { id: 'qian', lines: '111', symbol: '☰', chinese: '乾', pinyin: 'qián', image: 'heaven', imageZh: '天', quality: 'strong' },
  { id: 'dui', lines: '110', symbol: '☱', chinese: '兌', pinyin: 'duì', image: 'lake', imageZh: '澤', quality: 'joyful' },
  { id: 'li', lines: '101', symbol: '☲', chinese: '離', pinyin: 'lí', image: 'fire', imageZh: '火', quality: 'clinging and bright' },
  { id: 'zhen', lines: '100', symbol: '☳', chinese: '震', pinyin: 'zhèn', image: 'thunder', imageZh: '雷', quality: 'arousing' },
  { id: 'xun', lines: '011', symbol: '☴', chinese: '巽', pinyin: 'xùn', image: 'wind and wood', imageZh: '風', quality: 'penetrating' },
  { id: 'kan', lines: '010', symbol: '☵', chinese: '坎', pinyin: 'kǎn', image: 'water', imageZh: '水', quality: 'perilous' },
  { id: 'gen', lines: '001', symbol: '☶', chinese: '艮', pinyin: 'gèn', image: 'mountain', imageZh: '山', quality: 'still' },
  { id: 'kun', lines: '000', symbol: '☷', chinese: '坤', pinyin: 'kūn', image: 'earth', imageZh: '地', quality: 'yielding' },
];

export interface Hexagram {
  /** King Wen order, 1 to 64. */
  number: number;
  id: string;
  traditional: string;
  simplified: string;
  pinyin: string;
  /** Legge's romanisation in SBE vol. 16; he gives no English titles. */
  legge: string;
  english: string;
  lines: string;
  symbol: string;
  lower: Trigram;
  upper: Trigram;
}

type Row = [number, string, string, string, string, string, string];

const rows: Row[] = [
  [1, '乾', '乾', 'Qián', 'Khien', 'The Creative', '111111'],
  [2, '坤', '坤', 'Kūn', 'Khwăn', 'The Receptive', '000000'],
  [3, '屯', '屯', 'Zhūn', 'Kun', 'Difficulty at the Beginning', '100010'],
  [4, '蒙', '蒙', 'Méng', 'Măng', 'Youthful Folly', '010001'],
  [5, '需', '需', 'Xū', 'Hsü', 'Waiting', '111010'],
  [6, '訟', '讼', 'Sòng', 'Sung', 'Conflict', '010111'],
  [7, '師', '师', 'Shī', 'Sze', 'The Army', '010000'],
  [8, '比', '比', 'Bǐ', 'Pî', 'Holding Together', '000010'],
  [9, '小畜', '小畜', 'Xiǎo Xù', 'Hsiâo Khû', 'Small Taming', '111011'],
  [10, '履', '履', 'Lǚ', 'Lî', 'Treading', '110111'],
  [11, '泰', '泰', 'Tài', 'Thâi', 'Peace', '111000'],
  [12, '否', '否', 'Pǐ', 'Phî', 'Standstill', '000111'],
  [13, '同人', '同人', 'Tóng Rén', 'Thung Zăn', 'Fellowship', '101111'],
  [14, '大有', '大有', 'Dà Yǒu', 'Tâ Yû', 'Great Possession', '111101'],
  [15, '謙', '谦', 'Qiān', 'Khien', 'Modesty', '001000'],
  [16, '豫', '豫', 'Yù', 'Yü', 'Enthusiasm', '000100'],
  [17, '隨', '随', 'Suí', 'Sui', 'Following', '100110'],
  [18, '蠱', '蛊', 'Gǔ', 'Kû', 'Work on What Has Decayed', '011001'],
  [19, '臨', '临', 'Lín', 'Lin', 'Approach', '110000'],
  [20, '觀', '观', 'Guān', 'Kwân', 'Contemplation', '000011'],
  [21, '噬嗑', '噬嗑', 'Shì Kè', 'Shih Ho', 'Biting Through', '100101'],
  [22, '賁', '贲', 'Bì', 'Pî', 'Grace', '101001'],
  [23, '剝', '剥', 'Bō', 'Po', 'Splitting Apart', '000001'],
  [24, '復', '复', 'Fù', 'Fû', 'Return', '100000'],
  [25, '无妄', '无妄', 'Wú Wàng', 'Wû Wang', 'Innocence', '100111'],
  [26, '大畜', '大畜', 'Dà Xù', 'Tâ Khû', 'Great Taming', '111001'],
  [27, '頤', '颐', 'Yí', 'Î', 'Nourishment', '100001'],
  [28, '大過', '大过', 'Dà Guò', 'Tâ Kwo', 'Great Exceeding', '011110'],
  [29, '坎', '坎', 'Kǎn', 'Khan', 'The Abyss', '010010'],
  [30, '離', '离', 'Lí', 'Lî', 'The Clinging', '101101'],
  [31, '咸', '咸', 'Xián', 'Hsien', 'Influence', '001110'],
  [32, '恒', '恒', 'Héng', 'Hăng', 'Duration', '011100'],
  [33, '遯', '遁', 'Dùn', 'Thun', 'Retreat', '001111'],
  [34, '大壯', '大壮', 'Dà Zhuàng', 'Tâ Kwang', 'Great Power', '111100'],
  [35, '晉', '晋', 'Jìn', 'Žin', 'Progress', '000101'],
  [36, '明夷', '明夷', 'Míng Yí', 'Ming Î', 'Darkening of the Light', '101000'],
  [37, '家人', '家人', 'Jiā Rén', 'Kiâ Zăn', 'The Family', '101011'],
  [38, '睽', '睽', 'Kuí', 'Khwei', 'Opposition', '110101'],
  [39, '蹇', '蹇', 'Jiǎn', 'Kien', 'Obstruction', '001010'],
  [40, '解', '解', 'Xiè', 'Kieh', 'Deliverance', '010100'],
  [41, '損', '损', 'Sǔn', 'Sun', 'Decrease', '110001'],
  [42, '益', '益', 'Yì', 'Yî', 'Increase', '100011'],
  [43, '夬', '夬', 'Guài', 'Kwâi', 'Breakthrough', '111110'],
  [44, '姤', '姤', 'Gòu', 'Kâu', 'Coming to Meet', '011111'],
  [45, '萃', '萃', 'Cuì', 'Žhui', 'Gathering Together', '000110'],
  [46, '升', '升', 'Shēng', 'Shăng', 'Pushing Upward', '011000'],
  [47, '困', '困', 'Kùn', 'Khwăn', 'Oppression', '010110'],
  [48, '井', '井', 'Jǐng', 'Žing', 'The Well', '011010'],
  [49, '革', '革', 'Gé', 'Ko', 'Revolution', '101110'],
  [50, '鼎', '鼎', 'Dǐng', 'Ting', 'The Cauldron', '011101'],
  [51, '震', '震', 'Zhèn', 'Kăn', 'The Arousing', '100100'],
  [52, '艮', '艮', 'Gèn', 'Kăn', 'Keeping Still', '001001'],
  [53, '漸', '渐', 'Jiàn', 'Kien', 'Gradual Development', '001011'],
  [54, '歸妹', '归妹', 'Guī Mèi', 'Kwei Mei', 'The Marrying Maiden', '110100'],
  [55, '豐', '丰', 'Fēng', 'Făng', 'Abundance', '101100'],
  [56, '旅', '旅', 'Lǚ', 'Lü', 'The Wanderer', '001101'],
  [57, '巽', '巽', 'Xùn', 'Sun', 'The Gentle', '011011'],
  [58, '兌', '兑', 'Duì', 'Tui', 'The Joyous', '110110'],
  [59, '渙', '涣', 'Huàn', 'Hwân', 'Dispersion', '010011'],
  [60, '節', '节', 'Jié', 'Kieh', 'Limitation', '110010'],
  [61, '中孚', '中孚', 'Zhōng Fú', 'Kung Fû', 'Inner Truth', '110011'],
  [62, '小過', '小过', 'Xiǎo Guò', 'Hsiâo Kwo', 'Small Exceeding', '001100'],
  [63, '既濟', '既济', 'Jì Jì', 'Kî Žî', 'After Completion', '101010'],
  [64, '未濟', '未济', 'Wèi Jì', 'Wei Žî', 'Before Completion', '010101'],
];

const trigramFor = (lines: string): Trigram => {
  const found = trigrams.find((t) => t.lines === lines);
  if (!found) throw new Error(`No trigram ${lines}`);
  return found;
};

export const hexagrams: readonly Hexagram[] = rows.map(([number, traditional, simplified, pinyin, legge, english, lines]) => ({
  number,
  id: String(number),
  traditional,
  simplified,
  pinyin,
  legge,
  english,
  lines,
  symbol: String.fromCodePoint(0x4dc0 + number - 1),
  lower: trigramFor(lines.slice(0, 3)),
  upper: trigramFor(lines.slice(3)),
}));

const byPattern = new Map(hexagrams.map((h) => [h.lines, h]));

export function hexagram(number: number): Hexagram {
  const found = hexagrams[number - 1];
  if (!found) throw new RangeError(`No hexagram ${number}`);
  return found;
}

export function hexagramByLines(lines: string): Hexagram {
  const found = byPattern.get(lines);
  if (!found) throw new RangeError(`No hexagram with lines ${lines}`);
  return found;
}
