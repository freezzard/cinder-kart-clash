// Deterministic seeded random stream: the same seed always builds the same
// circuit, item boxes and rival habits, in play and in screenshot mode.
export function makeKartRng(seedValue) {
  let kartState = (seedValue >>> 0) || 987654321;
  const kartNext = () => {
    kartState ^= kartState << 13;
    kartState ^= kartState >>> 17;
    kartState ^= kartState << 5;
    kartState >>>= 0;
    return kartState / 4294967296;
  };
  return {
    next: kartNext,
    range(low, high) { return low + kartNext() * (high - low); },
    int(low, high) { return low + Math.floor(kartNext() * (high - low + 1)); },
    pick(list) { return list[Math.floor(kartNext() * list.length)]; },
  };
}

export function clampKart(value, low, high) {
  return Math.max(low, Math.min(high, value));
}

export function wrapKart(value, limit) {
  let wrapped = value % limit;
  if (wrapped < 0) wrapped += limit;
  return wrapped;
}

export function overlapKart(x1, w1, x2, w2, percent) {
  const half1 = (w1 * (percent || 1)) / 2;
  const half2 = (w2 * (percent || 1)) / 2;
  return !(x1 + half1 < x2 - half2 || x1 - half1 > x2 + half2);
}
