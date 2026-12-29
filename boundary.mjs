// For a fresh reading, compare the nearest and farthest edges to the radius.
// This local exercise creates no receipt. Never use it to authorize a real check-in.
export function classify(distance, accuracy, radius) {
  if (![distance, accuracy, radius].every(Number.isFinite) ||
      distance < 0 || accuracy < 0 || radius <= 0) throw new Error("Invalid measurements.");
  if (distance + accuracy <= radius) return "inside";
  if (distance - accuracy > radius) return "outside";
  return "inconclusive";
}

if (import.meta.main) {
  const args = process.argv.slice(2);
  if (args.length && (args.length !== 3 || args.some(x => !x.trim()))) {
    throw new Error("Supply distance, accuracy and radius in metres.");
  }
  const readings = args.length ? [args.map(Number)] : [[67, 5, 80], [67, 20, 80], [90, 5, 80]];
  console.table(readings.map(([distance, accuracy, radius]) => ({
    distance, accuracy, radius, decision: classify(distance, accuracy, radius)
  })));
}
