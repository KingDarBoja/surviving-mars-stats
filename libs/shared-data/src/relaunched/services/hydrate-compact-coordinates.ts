import type {
  CompactMapCoordinatesDataset,
  RelaunchedCoordinateRow,
} from '../schemas/relaunched.schemas';

export function hydrateCompactCoordinates(
  dataset: CompactMapCoordinatesDataset,
): RelaunchedCoordinateRow[] {
  const { blank_maps, locales, coordinates } = dataset;

  return coordinates.map<RelaunchedCoordinateRow>((tuple) => {
    const [
      id,
      lat,
      lon,
      altitude_m,
      temperature_c,
      localeIdx,
      terrain_type_raw,
      metals,
      metals_raw,
      concrete,
      concrete_raw,
      water,
      water_raw,
      dust_devils,
      dust_devils_raw,
      dust_storms,
      dust_storms_raw,
      meteors,
      meteors_raw,
      cold_waves,
      cold_waves_raw,
      landing_spots,
      eligible_map_ids,
    ] = tuple;

    const eligible_blank_maps = eligible_map_ids.map(
      (idx) => blank_maps[idx] ?? String(idx),
    );
    const latitude: 'N' | 'S' = lat < 0 ? 'N' : 'S';
    const longitude: 'W' | 'E' = lon < 0 ? 'W' : 'E';

    return {
      id,
      lat,
      lon,
      latitude_deg: Math.abs(lat),
      latitude,
      longitude_deg: Math.abs(lon),
      longitude,
      altitude_m,
      temperature_c,
      locale_name: locales[localeIdx] ?? 'Colony Site',
      terrain_type_raw,
      metals,
      metals_raw,
      concrete,
      concrete_raw,
      water,
      water_raw,
      dust_devils,
      dust_devils_raw,
      dust_storms,
      dust_storms_raw,
      meteors,
      meteors_raw,
      cold_waves,
      cold_waves_raw,
      sum_resources: metals + concrete + water,
      sum_disasters: dust_devils + dust_storms + meteors + cold_waves,
      landing_spots,
      landing_spots_view: landing_spots.join(', '),
      eligible_blank_maps,
      eligible_maps_count: eligible_blank_maps.length,
    };
  });
}
