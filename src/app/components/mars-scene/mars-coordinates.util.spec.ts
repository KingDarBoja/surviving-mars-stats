import {
  getSurfaceNormalQuaternion,
  getTargetPlanetYRotation,
  latLonToCartesian,
} from './mars-coordinates.util';

/** Rotates local +Z (0, 0, 1) by quaternion [x, y, z, w]. */
function rotateForward([qx, qy, qz, qw]: readonly [
  number,
  number,
  number,
  number,
]): [number, number, number] {
  return [
    2 * (qx * qz + qw * qy),
    2 * (qy * qz - qw * qx),
    1 - 2 * (qx * qx + qy * qy),
  ];
}

describe('mars-coordinates.util', () => {
  const radius = 6.92;

  it('places points on the requested sphere radius', () => {
    const samples: [number, 'N' | 'S', number, 'E' | 'W'][] = [
      [0, 'N', 0, 'E'],
      [25, 'N', 120, 'W'],
      [45, 'S', 75, 'E'],
      [89, 'N', 180, 'W'],
    ];

    for (const [lat, latDir, lon, lonDir] of samples) {
      const [x, y, z] = latLonToCartesian(lat, latDir, lon, lonDir, radius);
      expect(Math.hypot(x, y, z)).toBeCloseTo(radius, 5);
    }
  });

  it('maps north and south poles along +/-Y', () => {
    const [, northY] = latLonToCartesian(90, 'N', 0, 'E', radius);
    const [, southY] = latLonToCartesian(90, 'S', 0, 'E', radius);

    expect(northY).toBeCloseTo(radius, 5);
    expect(southY).toBeCloseTo(-radius, 5);
  });

  it('maps equator to y=0 and differentiates east vs west longitudes', () => {
    const [ex, ey, ez] = latLonToCartesian(0, 'N', 90, 'E', radius);
    const [wx, wy, wz] = latLonToCartesian(0, 'S', 90, 'W', radius);

    expect(ey).toBeCloseTo(0, 5);
    expect(wy).toBeCloseTo(0, 5);
    expect(ez).toBeCloseTo(-wz, 5);
    expect(ex).toBeCloseTo(wx, 5);
  });

  it('computes distinct target Y rotations for east vs west', () => {
    const east = getTargetPlanetYRotation(45, 'E');
    const west = getTargetPlanetYRotation(45, 'W');
    expect(east).not.toBeCloseTo(west, 5);
  });

  describe('getSurfaceNormalQuaternion', () => {
    it('aligns local +Z with outward surface normals across the sphere', () => {
      const positions: [number, number, number][] = [
        latLonToCartesian(0, 'N', 0, 'E', radius),
        latLonToCartesian(35, 'N', 110, 'W', radius),
        latLonToCartesian(50, 'S', 40, 'E', radius),
        latLonToCartesian(90, 'N', 0, 'E', radius),
        latLonToCartesian(90, 'S', 0, 'E', radius),
        [0, 0, radius],
        [0, 0, -radius],
      ];

      for (const pos of positions) {
        const len = Math.hypot(pos[0], pos[1], pos[2]);
        const nx = pos[0] / len;
        const ny = pos[1] / len;
        const nz = pos[2] / len;
        const quat = getSurfaceNormalQuaternion(pos);
        const [fx, fy, fz] = rotateForward(quat);

        expect(fx * nx + fy * ny + fz * nz).toBeCloseTo(1, 5);
        expect(fx).toBeCloseTo(nx, 5);
        expect(fy).toBeCloseTo(ny, 5);
        expect(fz).toBeCloseTo(nz, 5);
      }
    });

    it('returns the identity quaternion for a zero vector', () => {
      expect(getSurfaceNormalQuaternion([0, 0, 0])).toEqual([0, 0, 0, 1]);
    });
  });
});
