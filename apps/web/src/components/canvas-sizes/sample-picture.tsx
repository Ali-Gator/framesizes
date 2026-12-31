/** The picture on every drawn canvas: a sun over three hills, in the canvas's own shape. */
export function SamplePicture({ width: w, height: h }: { width: number; height: number }) {
  const n = (v: number) => Math.round(v * 10) / 10;
  const hill = (a: number, b: number, c: number, d: number) =>
    `M0 ${n(h * a)}C${n(w * 0.3)} ${n(h * b)} ${n(w * 0.6)} ${n(h * c)} ${n(w)} ${n(h * d)}V${n(h)}H0Z`;
  return (
    <>
      <rect width={w} height={h} fill="#EFE4D0" />
      <circle cx={n(w * 0.68)} cy={n(h * 0.3)} r={n(Math.min(w, h) * 0.17)} fill="#E3A33B" />
      <path d={hill(0.6, 0.42, 0.62, 0.5)} fill="#C65F3C" />
      <path d={hill(0.7, 0.72, 0.58, 0.68)} fill="#5E7B67" />
      <path d={hill(0.86, 0.76, 0.9, 0.8)} fill="#2E4639" />
    </>
  );
}
