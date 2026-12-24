export type RelaunchedColor = {
  r: number;
  g: number;
  b: number;
  a: number;
  hex: string;
};

/* ---------- Achievements ---------- */
export type RelaunchedAchievement = {
  id: string;
  group: string | null;
  display_name: string | null;
  description: string | null;
  how_to: string | null;
  image: string | null;
  steam_id?: string | null;
  xbox_id?: number | null;
  ps5_id?: number | null;
  epic?: boolean;
  source_dlc: string;
};

export type AchievementsDataset = {
  schema_version: string;
  achievements: RelaunchedAchievement[];
};

/* ---------- Buildings ---------- */
export type BuildingCategory = {
  id: string;
  display_name: string | null;
  icon: string | null;
  sort_key: number | null;
  source_dlc: string;
};

export type BuildingSubcategory = {
  id: string;
  category: string | null;
  display_name: string | null;
  description: string | null;
  icon: string | null;
  sort_key: number | null;
  source_dlc: string;
};

export type BuildingUpgrade = {
  id: string;
  display_name: string | null;
  description: string | null;
  icon: string | null;
  can_disable?: boolean;
  cost?: Record<string, number>;
};

export type RelaunchedBuilding = {
  id: string;
  display_name: string | null;
  display_name_pl: string | null;
  description: string | null;
  category: string | null;
  subcategory: string | null;
  group: string | null;
  object_class?: string | null;
  entity?: string | null;
  icon: string | null;
  wonder: boolean;
  build_once: boolean;
  dome_forbidden: boolean;
  dome_required: boolean;
  can_refab: boolean;
  build_points?: number | null;
  construction_cost: Record<string, number>;
  maintenance: { resource: string; amount: number } | null;
  production: Record<string, number>;
  consumption: Record<string, number>;
  custom_labels: string[];
  unlocked_by_tech: string[];
  upgrades: BuildingUpgrade[];
  source_dlc: string;
};

export type BuildingsDataset = {
  schema_version: string;
  categories: BuildingCategory[];
  subcategories: BuildingSubcategory[];
  buildings: RelaunchedBuilding[];
};

/* ---------- Colonists & Specializations ---------- */
export type ColonistSpecialization = {
  id: string;
  display_name: string | null;
  display_name_plural: string | null;
  display_name_capital: string | null;
  description: string | null;
  trait_description: string | null;
  icon: string | null;
  sort_key: number | null;
  add_interest: string | null;
  remove_interest: string | null;
  default_interests: string[];
  workplaces: string[];
  source_dlc: string;
};

export type ColonistAgeGroup = {
  id: string;
  display_name: string | null;
  description: string | null;
  trait_description: string | null;
  min_age_sols: number | null;
  next_age_group: string | null;
  applicant_weight: number | null;
  source_dlc: string;
};

export type ColonistInterest = {
  id: string;
  display_name: string | null;
  is_base_interest: boolean;
};

export type ColonistWorkType = {
  id: string;
  group: string | null;
  explanation: string | null;
  comfort?: number;
  health?: number;
  morale?: number;
  sanity?: number;
  source_dlc: string;
};

export type ColonistStatImpact = {
  id: string;
  explanation: string | null;
  comfort?: number;
  health?: number;
  morale?: number;
  sanity?: number;
  sort_key?: number;
  source_dlc: string;
};

export type DeathReason = {
  id: string;
  display_name: string | null;
};

export type ColonistsDataset = {
  schema_version: string;
  specializations: ColonistSpecialization[];
  age_groups: ColonistAgeGroup[];
  interests: ColonistInterest[];
  work_types: ColonistWorkType[];
  stats_impacts: {
    rest: ColonistStatImpact[];
    work_end: ColonistStatImpact[];
  };
  death_reasons: DeathReason[];
};

/* ---------- Commanders ---------- */
export type RelaunchedCommander = {
  id: string;
  display_name: string | null;
  effect: string | null;
  recommendation: string | null;
  group: string | null;
  sort_key: number | null;
  challenge_mod: number | null;
  bonus_rockets: number | null;
  bonus_techs: string[];
  source_dlc: string;
};

export type CommandersDataset = {
  schema_version: string;
  commanders: RelaunchedCommander[];
};

/* ---------- Factions ---------- */
export type RelaunchedFaction = {
  id: string;
  display_name: string | null;
  flavor_text: string | null;
  approves: string | null;
  disapproves: string | null;
  group: string | null;
  icon: string | null;
  color: RelaunchedColor | null;
  second_color?: RelaunchedColor | null;
  is_martian?: boolean;
  is_sponsor?: boolean;
  disaster_type?: string | null;
  hated_factions?: string[];
  likes?: string[];
  dislikes?: string[];
  source_dlc: string;
};

export type FactionPolarization = {
  id: string;
  group: string | null;
  MinAffectThreshold?: number;
  MaxAffectThreshold?: number;
  MinAffectPercent?: number;
  MaxAffectPercent?: number;
  StarChances?: number[];
  source_dlc: string;
};

export type FactionsDataset = {
  schema_version: string;
  factions: RelaunchedFaction[];
  polarizations: FactionPolarization[];
};

/* ---------- Laws & Policies ---------- */
export type PolicyCategory = {
  id: string;
  display_name: string | null;
  display_name_caps: string | null;
  group: string | null;
  SortKey?: number;
  ministry?: string | null;
  source_dlc: string;
};

export type RelaunchedPolicy = {
  id: string;
  PolicyCategory?: string | null;
  SingleLaw?: boolean;
  SortKey?: number;
  display_name: string | null;
  description?: string | null;
  group: string | null;
  icon: string | null;
  source_dlc: string;
};

export type LawFactionLike = {
  Faction: string;
  Value: number;
  Explanation: string | null;
  VoteOnly?: boolean;
};

export type LawParameter = {
  id?: string;
  Name?: string;
  display_name?: string | null;
  Value?: number | string;
  Default?: number | string;
};

export type RelaunchedLaw = {
  id: string;
  display_name: string | null;
  description: string | null;
  policy?: string | null;
  group: string | null;
  can_be_repealed?: boolean;
  Obsolete?: boolean;
  Parameters?: LawParameter[];
  FactionLikes?: LawFactionLike[];
  source_dlc: string;
};

export type AssemblyChoice = {
  id?: string;
  display_name: string | null;
  description?: string | null;
  first_picks?: string[];
  goals?: { id: string; class?: string }[];
  source_dlc?: string;
};

export type IndependenceStage = {
  id?: string;
  display_name?: string | null;
  description?: string | null;
  SortKey?: number;
  source_dlc?: string;
};

export type FlightPolicy = {
  id?: string;
  display_name?: string | null;
  description?: string | null;
  AllowAutoMode?: boolean;
  AllowDepartNow?: boolean;
  AllowEditPayload?: boolean;
  source_dlc?: string;
};

export type LawsAndPoliciesDataset = {
  schema_version: string;
  laws: RelaunchedLaw[];
  policies: RelaunchedPolicy[];
  policy_categories: PolicyCategory[];
  assembly_choices: AssemblyChoice[];
  independence_progress: IndependenceStage[];
  flight_policies: FlightPolicy[];
};

/* ---------- Sponsors & Milestones ---------- */
export type SponsorGoal = {
  id: string;
  description: string | null;
  group: string | null;
  source_dlc: string;
};

export type SponsorLogo = {
  id: string;
  display_name: string | null;
  image: string | null;
  entity_name?: string | null;
  group: string | null;
  source_dlc: string;
};

export type RivalColony = {
  id?: string;
  display_name: string | null;
  description: string | null;
  SortKey?: number;
  biases?: { tag: string; bias: number }[];
  source_dlc?: string;
};

export type RelaunchedSponsor = {
  id: string;
  display_name: string | null;
  effect: string | null;
  flavor_text: string | null;
  difficulty: string | null;
  recommendation: string | null;
  group: string | null;
  hidden: boolean;
  sort_key: number | null;
  challenge_mod: number | null;
  funding_millions: number | null;
  cargo_kg: number | null;
  initial_rockets: number | null;
  initial_applicants: number | null;
  research_points: number | null;
  default_logo: string | null;
  faction: string | null;
  default_founding_faction: string | null;
  black_market_resource: string | null;
  black_market_price_millions: number | null;
  goals?: string[];
  source_dlc: string;
};

export type SponsorsDataset = {
  schema_version: string;
  sponsors: RelaunchedSponsor[];
  sponsor_goals: SponsorGoal[];
  logos: SponsorLogo[];
  rival_colonies: RivalColony[];
};

export type RelaunchedMilestone = {
  id: string;
  display_name: string | null;
  description: string | null;
  group: string | null;
  SortKey?: number;
  base_score: number | null;
  bonus_score: number | null;
  bonus_score_expiration: number | null;
  source_dlc: string;
};

export type MilestonesDataset = {
  schema_version: string;
  milestones: RelaunchedMilestone[];
};

/* ---------- Resources ---------- */
export type RelaunchedResource = {
  id: string;
  display_name: string | null;
  description?: string | null;
  group: string | null;
  SortKey?: number;
  LockState?: string | null;
  in_groups?: string[];
  maintenance_resource?: boolean;
  surface_deposit?: boolean;
  text_icon?: string | null;
  ui_icon?: string | null;
  source_dlc: string;
};

export type ResourcePreset = {
  Id: string;
  resource: string;
  SmallClusterDeposits?: { from: number; to: number };
  BigClusterDeposits?: { from: number; to: number };
  SmallClustersCount?: { from: number; to: number };
  BigClustersCount?: { from: number; to: number };
  DepositVolume?: { from: number; to: number };
  source_dlc: string;
};

export type TerraformingParam = {
  id: string;
  display_name: string | null;
  description: string | null;
  display_icon?: string | null;
  group: string | null;
  alias?: string | null;
  Threshold?: number | { Id: string; Threshold: number }[];
  Boost?: { Label: string; Prop: string; Percent?: number; Amount?: number }[];
  Factors?: { Id: string; display_name: string | null; units?: string }[];
  source_dlc: string;
};

export type ResourcesDataset = {
  schema_version: string;
  resources: RelaunchedResource[];
  resource_presets: ResourcePreset[];
  terraforming_params: TerraformingParam[];
};

/* ---------- Tech Tree ---------- */
export type TechField = {
  id: string;
  display_name: string | null;
  display_name_caps: string | null;
  description: string | null;
  discoverable: boolean;
  obsolete: boolean;
  source_dlc: string;
};

export type TechGroup = {
  id: string;
  field: string;
  display_name: string | null;
  cluster_label: string | null;
  cluster_additional_label: string | null;
  source_dlc: string;
};

export type TechMapLabel = {
  id: string;
  group: string;
  display_name: string | null;
  map_pos: { x: number; y: number } | null;
  source_dlc: string;
};

export type TechNodeParameter = {
  name: string;
  type: string;
  value: number | string;
  comment?: string;
};

export type TechNode = {
  id: string;
  group: string;
  field: string;
  display_name: string | null;
  short_description: string | null;
  description: string | null;
  flavor: string | null;
  icon: string | null;
  is_breakthrough: boolean;
  lock_state: string | null;
  unknown: boolean;
  can_be_researched: boolean;
  map_pos: { x: number; y: number } | null;
  prerequisites: string[];
  unlocks_nodes: string[];
  parameters: TechNodeParameter[];
  unlocked_buildings: string[];
  unlocked_upgrades: string[];
  source_dlc: string;
};

export type TechTreeDataset = {
  schema_version: string;
  fields: TechField[];
  groups: TechGroup[];
  map_labels: TechMapLabel[];
  nodes: TechNode[];
  breakthroughs: TechNode[];
  position_overrides_count: number;
};

/* ---------- Maps, Landing Spots & Compact Coordinates ---------- */
export type RelaunchedMap = {
  id: string;
  internal_id: string;
  group: string | null;
  is_random_map: boolean;
  is_prefab_map: boolean;
  environment: string | null;
  weight: number | null;
  challenge_rating: number | null;
  topography_difficulty: string | null;
  map_altitude: { from: number; to: number } | null;
  map_latitude: { from: number; to: number } | null;
  map_longitude: { from: number; to: number } | null;
  type_info: Record<string, number>;
  width: number;
  height: number;
  height_map_avg: number;
  height_map_min: number;
  height_map_max: number;
  base_layer: string | null;
  lightmodel: string | null;
  map_settings: {
    ColdWave?: string;
    DustDevils?: string;
    DustStorm?: string;
    Meteor?: string;
  };
};

export type RandomMapPreset = {
  Id: string;
  Seed?: number;
  PlayRatioTarget?: number;
  BlankMap?: string;
  MaxMapHeight?: number;
  MinMapHeight?: number;
  ColdAreaChance?: number;
  ColdAreaCount?: number;
  source_dlc?: string;
};

export type MapsDataset = {
  schema_version: string;
  maps: RelaunchedMap[];
  random_map_presets: RandomMapPreset[];
};

export type RelaunchedLandingSpot = {
  id: string;
  group: string | null;
  display_name: string | null;
  quickstart: boolean;
  map: string | null;
  challenge_id: string | null;
  coord_id: string;
  lat: number;
  lon: number;
  altitude_m: number;
  temperature_c: number;
  locale_id: number;
  locale_name: string;
  resources: {
    metals: { raw: number; rating: number };
    concrete: { raw: number; rating: number };
    water: { raw: number; rating: number };
  };
  threats: {
    dust_devils: { raw: number; rating: number };
    dust_storms: { raw: number; rating: number };
    meteors: { raw: number; rating: number };
    cold_waves: { raw: number; rating: number };
  };
  source_dlc: string;
};

export type LandingSpotsDataset = {
  schema_version: string;
  landing_spots: RelaunchedLandingSpot[];
};

export type CompactCoordinateTuple = [
  id: string,
  lat: number,
  lon: number,
  altitude_m: number,
  temperature_c: number,
  localeIdx: number,
  terrain_type_raw: number,
  metals_rating: number,
  metals_raw: number,
  concrete_rating: number,
  concrete_raw: number,
  water_rating: number,
  water_raw: number,
  dd_rating: number,
  dd_raw: number,
  ds_rating: number,
  ds_raw: number,
  met_rating: number,
  met_raw: number,
  cw_rating: number,
  cw_raw: number,
  landing_spots: string[],
  eligible_map_ids: number[],
];

export type CompactMapCoordinatesDataset = {
  schema_version: string;
  step_degrees: number;
  total_coordinates: number;
  blank_maps: string[];
  locales: string[];
  coordinates: CompactCoordinateTuple[];
};

export type RelaunchedCoordinateRow = {
  id: string;
  lat: number;
  lon: number;
  latitude_deg: number;
  latitude: 'N' | 'S';
  longitude_deg: number;
  longitude: 'W' | 'E';
  altitude_m: number;
  temperature_c: number;
  locale_name: string;
  terrain_type_raw: number;
  metals: number;
  metals_raw: number;
  concrete: number;
  concrete_raw: number;
  water: number;
  water_raw: number;
  dust_devils: number;
  dust_devils_raw: number;
  dust_storms: number;
  dust_storms_raw: number;
  meteors: number;
  meteors_raw: number;
  cold_waves: number;
  cold_waves_raw: number;
  sum_resources: number;
  sum_disasters: number;
  landing_spots: string[];
  landing_spots_view: string;
  eligible_blank_maps: string[];
  eligible_maps_count: number;
};
