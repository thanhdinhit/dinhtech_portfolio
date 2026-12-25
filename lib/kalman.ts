// Bộ lọc Kalman một chiều, mô hình vận tốc không đổi. Tách khỏi giao diện để dễ thử.

export type Sample = { truth: number; raw: number; est: number };

const Q = 0.015;

/** Tạo luồng đo có nhiễu và ước lượng của bộ lọc. `sigma`: độ lệch chuẩn của nhiễu cảm biến. */
export function createStream(random: () => number = Math.random) {
  let n = 0, x = 0, v = 0, p00 = 100, p01 = 0, p11 = 10;
  const gauss = () => Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random());

  return (sigma: number): Sample => {
    n++;
    const truth = 30 * Math.sin((2 * Math.PI * n) / 160) + 12 * Math.sin((2 * Math.PI * n) / 61);
    const raw = truth + gauss() * sigma;

    // Dự đoán
    x += v;
    p00 += 2 * p01 + p11 + Q / 4;
    p01 += p11 + Q / 2;
    p11 += Q;
    // Hiệu chỉnh theo phép đo
    const s = p00 + Math.max(sigma * sigma, 0.01), k0 = p00 / s, k1 = p01 / s, y = raw - x;
    x += k0 * y;
    v += k1 * y;
    p11 -= k1 * p01;
    p01 *= 1 - k0;
    p00 *= 1 - k0;
    return { truth, raw, est: x };
  };
}

export const rms = (list: Sample[], key: "raw" | "est") =>
  Math.sqrt(list.reduce((s, d) => s + (d[key] - d.truth) ** 2, 0) / Math.max(list.length, 1));
