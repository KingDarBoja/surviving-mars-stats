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

/**
 * Computes a quaternion [x, y, z, w] that aligns local +Z with the outward
 * surface normal at the given Cartesian position on Mars.
 */
export function getSurfaceNormalQuaternion(
  position: readonly [number, number, number],
): [number, number, number, number] {
  const length = Math.hypot(position[0], position[1], position[2]);
  if (length === 0) {
    return [0, 0, 0, 1];
  }

  const nx = position[0] / length;
  const ny = position[1] / length;
  const nz = position[2] / length;

  // Dot product of local +Z (0, 0, 1) with outward normal is nz.
  if (nz >= 1 - 1e-6) {
    return [0, 0, 0, 1];
  }
  if (nz <= -1 + 1e-6) {
    return [0, 1, 0, 0];
  }

  // Cross product (0, 0, 1) x (nx, ny, nz) = (-ny, nx, 0); w = 1 + dot.
  const qx = -ny;
  const qy = nx;
  const qz = 0;
  const qw = 1 + nz;
  const qLen = Math.hypot(qx, qy, qz, qw);
  return [qx / qLen, qy / qLen, qz / qLen, qw / qLen];
}
