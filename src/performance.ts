import type { GlobalConfig } from "./design.ts";

// Game reference: getAccelerationAtSpeed, updateTrainMotion and
// getAccelerationProfile. UI speeds are km/h, simulation speeds are m/s.
export function accelerationAtSpeed(g: GlobalConfig, speed: number): number {
  const v1 = g.v1 / 3.6,
    v2 = g.v2 / 3.6;
  const curve =
    speed <= v1
      ? v1 > 0
        ? g.a0 + ((g.a1 - g.a0) * speed) / v1
        : g.a0
      : speed <= v2
        ? (v1 * g.a1) / speed
        : (v1 * g.a1 * Math.pow(v2, g.exponent - 1)) / Math.pow(speed, g.exponent);
  return Math.min(g.a0, Math.max(0.05, curve));
}
export function accelerationProfile(g: GlobalConfig) {
  const dt = 0.5,
    max = g.maxSpeed / 3.6;
  const points = [{ t: 0, v: 0, a: 0, s: 0 }];
  let v = 0,
    a = 0,
    s = 0;
  for (let i = 1; i <= 4000 && max - v >= 0.01; i++) {
    s += v * dt;
    const target = accelerationAtSpeed(g, v);
    a = Math.min(target, a + 0.3 * dt, (max - v) / dt);
    v = Number((Math.round((v + a * dt) * 1e4) / 1e4).toFixed(4));
    a = Math.round(a * 1e4) / 1e4;
    points.push({ t: i * dt, v, a, s });
  }
  return points;
}
