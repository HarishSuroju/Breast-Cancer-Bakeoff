export function groupFeatures(features) {
  return {
    mean: features.slice(0, 10),
    se: features.slice(10, 20),
    worst: features.slice(20, 30)
  };
}