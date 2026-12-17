export function range(count, width, tile, level, progress) {
  const native = width / tile;
  const max = Math.max(0, Math.ceil(Math.log2(count / native)));
  const zoom = Math.max(0, Math.min(level, max));
  const span = Math.min(count, native * 2 ** zoom);
  const start = Math.max(0, Math.min(count - span, progress * count - span / 2));
  return { zoom, start, span, slots: Math.max(1, Math.ceil(native)) };
}
