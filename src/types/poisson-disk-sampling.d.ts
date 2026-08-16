declare module "poisson-disk-sampling" {
  export default class PoissonDiskSampling {
    constructor(options: { shape: number[]; minDistance: number; maxDistance: number; tries: number });
    fill(): number[][];
  }
}
