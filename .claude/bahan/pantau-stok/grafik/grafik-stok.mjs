// Draws the daily stock as bars. The input holds one entry per day; `stok` is null when the warehouse sent no report.

const DAYS_SHOWN = 7;
const CHART_HEIGHT = 200;
const BAR_WIDTH = 32;
const GAP = 12;
const UNITS_PER_LABEL = 1000;

const inThousands = (units) => (units / UNITS_PER_LABEL).toLocaleString('id-ID', { maximumFractionDigits: 1 });

export function stockChart(days) {
  const shown = days.slice(-DAYS_SHOWN).map(({ tanggal, stok }) => ({ tanggal, stok: stok ?? 0 }));
  const values = shown.map(({ stok }) => stok);
  const highest = Math.max(...values);
  const lowest = Math.min(...values.filter((value) => value > 0)) * 0.98;

  const bars = shown.map(({ tanggal, stok }, index) => {
    const height = Math.max(0, ((stok - lowest) / (highest - lowest)) * CHART_HEIGHT);
    const x = index * (BAR_WIDTH + GAP);
    return `<rect x="${x}" y="${CHART_HEIGHT - height}" width="${BAR_WIDTH}" height="${height}" />`
      + `<text x="${x}" y="${CHART_HEIGHT + 18}">${tanggal}</text>`
      + `<text x="${x}" y="${CHART_HEIGHT - height - 6}">${inThousands(stok)}</text>`;
  });

  return `<figure>
  <figcaption>Stok akhir hari, dalam ribuan unit, tujuh hari terakhir</figcaption>
  <svg viewBox="0 -24 ${DAYS_SHOWN * (BAR_WIDTH + GAP)} ${CHART_HEIGHT + 48}" role="img" aria-label="Stok akhir hari, tujuh hari terakhir">${bars.join('')}</svg>
  <a href="/stok/riwayat">Lihat semua</a>
</figure>`;
}
