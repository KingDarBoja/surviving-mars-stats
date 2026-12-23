import {
  getSurvivingMarsMapImagePath,
  SurvivingMarsMapName,
  SurvivingMarsMapNameI18N,
} from './map-name-schemas';

describe('map-name-schemas', () => {
  it('should use plural crater mix enum names matching CSVs and assets', () => {
    expect(SurvivingMarsMapName.BlankBigCratersCMix_01).toBe(
      'BlankBigCratersCMix_01',
    );
    expect(SurvivingMarsMapName.BlankBigCratersCMix_02).toBe(
      'BlankBigCratersCMix_02',
    );
  });

  it('should expose corrected display name for BlankBigHeartCMix_03', () => {
    expect(SurvivingMarsMapNameI18N[SurvivingMarsMapName.BlankBigHeartCMix_03]).toBe(
      'Big Heart Mix 03',
    );
  });

  it('should resolve .jpg for underground maps and .png for surface maps', () => {
    expect(
      getSurvivingMarsMapImagePath(SurvivingMarsMapName.BlankUnderground_01),
    ).toBe('images/maps/BlankUnderground_01.jpg');
    expect(
      getSurvivingMarsMapImagePath(SurvivingMarsMapName.BlankUnderground_04),
    ).toBe('images/maps/BlankUnderground_04.jpg');
    expect(
      getSurvivingMarsMapImagePath(SurvivingMarsMapName.BlankBigCratersCMix_01),
    ).toBe('images/maps/BlankBigCratersCMix_01.png');
    expect(getSurvivingMarsMapImagePath(SurvivingMarsMapName.BlankBig_01)).toBe(
      'images/maps/BlankBig_01.png',
    );
  });
});
