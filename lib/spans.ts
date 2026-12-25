/**
 * Chia n thẻ thành các hàng đầy, mỗi hàng tối đa `max` thẻ, để thêm bớt bao nhiêu thẻ cũng không hở ô.
 * Trả về số cột của từng thẻ trên lưới 12 cột. Ví dụ 10 thẻ, tối đa 3: hàng 2, 3, 3, 2.
 */
export function spans(n: number, max: number): number[] {
  if (n < 2) return n ? [6] : [];
  const rows = Math.ceil(n / max), few = Math.floor(n / rows), big = n % rows;
  const small = Array<number>(rows - big).fill(few);
  return [...small.slice(0, 1), ...Array<number>(big).fill(few + 1), ...small.slice(1)].flatMap((k) => Array<number>(k).fill(12 / k));
}
