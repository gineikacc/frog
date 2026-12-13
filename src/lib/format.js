export const fmtViews = v =>
  v >= 1e9 ? (v / 1e9).toFixed(2).replace(/\.?0+$/, "") + "B"
  : v >= 1e6 ? (v / 1e6).toFixed(1).replace(/\.0$/, "") + "M"
  : v >= 1e3 ? Math.round(v / 1e3) + "K"
  : String(v);
