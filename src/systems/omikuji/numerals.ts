const DIGITS = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九'];

/** Chinese numerals for 1 to 100, as written on lot sticks and slips. */
export function hanNumber(n: number): string {
  if (n === 100) return '一百';
  const tens = Math.floor(n / 10);
  const head = tens === 0 ? '' : `${tens === 1 ? '' : DIGITS[tens]}十`;
  return head + DIGITS[n % 10];
}
