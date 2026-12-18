type Point = { x: number; y: number };

type EyeContours = {
  LEFT_EYE?: Point[];
  RIGHT_EYE?: Point[];
};

function distance(a: Point, b: Point) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

/** Estimate eye openness from a 16-point ML Kit eye contour. */
function contourRatio(points?: Point[]) {
  if (!points || points.length < 8) return null;

  let cornerA = points[0];
  let cornerB = points[1];
  let width = 0;
  for (let i = 0; i < points.length; i += 1) {
    for (let j = i + 1; j < points.length; j += 1) {
      const span = distance(points[i], points[j]);
      if (span > width) {
        width = span;
        cornerA = points[i];
        cornerB = points[j];
      }
    }
  }
  if (width < 1) return null;

  const ux = (cornerB.x - cornerA.x) / width;
  const uy = (cornerB.y - cornerA.y) / width;
  const projections = points.map((point) => ({
    along: (point.x - cornerA.x) * ux + (point.y - cornerA.y) * uy,
    across: -(point.x - cornerA.x) * uy + (point.y - cornerA.y) * ux,
  }));

  const heights = [0.25, 0.5, 0.75].map((fraction) => {
    const target = width * fraction;
    const nearby = projections
      .filter((point) => Math.abs(point.along - target) <= width * 0.18)
      .map((point) => point.across);
    return nearby.length >= 2 ? Math.max(...nearby) - Math.min(...nearby) : null;
  });

  if (heights.some((height) => height === null)) return null;
  return heights.reduce<number>((sum, height) => sum + (height ?? 0), 0) / (3 * width);
}

export function eyeAspectRatio(contours?: EyeContours) {
  const left = contourRatio(contours?.LEFT_EYE);
  const right = contourRatio(contours?.RIGHT_EYE);
  if (left === null || right === null) return null;
  return (left + right) / 2;
}
