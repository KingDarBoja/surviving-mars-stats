import {
  getTargetPlanetYRotation,
  latLonToCartesian,
} from './mars-coordinates.util';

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
});
