// Small seeded 1D smooth (Perlin-style) noise generator, output roughly in [0, 1].
// Used to drive idle wandering motion when nothing is actively driving a value.
export class ValueNoise1D {
  private perm: number[];

  constructor(seed = 1) {
    let s = seed || 1;
    const rand = () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
    const base = Array.from({ length: 256 }, (_, i) => i);
    for (let i = 255; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [base[i], base[j]] = [base[j], base[i]];
    }
    this.perm = base.concat(base);
  }

  private grad(hash: number, x: number) {
    return (hash & 1) === 0 ? x : -x;
  }

  getVal(t: number): number {
    const X = Math.floor(t) & 255;
    const x = t - Math.floor(t);
    const u = x * x * x * (x * (x * 6 - 15) + 10);
    const a = this.grad(this.perm[X], x);
    const b = this.grad(this.perm[X + 1], x - 1);
    return (a + u * (b - a)) * 0.5 + 0.5;
  }
}
