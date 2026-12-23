/**
 * Converts Martian latitude/longitude degrees and hemisphere flags to a
 * right-handed Three.js SphereGeometry Cartesian point.
 */
export function latLonToCartesian(
  latDeg: number,
  latDir: 'N' | 'S',
  lonDeg: number,
  lonDir: 'E' | 'W',
  radius: number,
): [number, number, number] {
  const signedLat = latDir === 'S' ? -latDeg : latDeg;
  const signedLon = lonDir === 'W' ? -lonDeg : lonDeg;

  const phi = ((90 - signedLat) * Math.PI) / 180;
  const theta = ((signedLon + 180) * Math.PI) / 180;

  const x = -radius * Math.sin(phi) * Math.cos(theta);
  const y = radius * Math.cos(phi);
  const z = radius * Math.sin(phi) * Math.sin(theta);

  return [x, y, z];
}

/**
 * Computes the Y-axis rotation (in radians) that turns the given longitude
 * toward the +Z camera axis.
 */
export function getTargetPlanetYRotation(
  lonDeg: number,
  lonDir: 'E' | 'W',
): number {
  const signedLon = lonDir === 'W' ? -lonDeg : lonDeg;
  return -(signedLon * Math.PI) / 180 - Math.PI / 2;
}
