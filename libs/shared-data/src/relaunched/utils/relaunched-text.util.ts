export type RelaunchedTextContext = {
  buildingsById?: ReadonlyMap<
    string,
    {
      display_name?: string | null;
      display_name_pl?: string | null;
      construction_cost?: Record<string, number>;
    }
  >;
  vars?: Record<string, string | number | null | undefined>;
};

const ICON_ALT_LABELS: Record<string, string> = {
  icon_TemperatureTP_alt: 'Temperature',
  icon_AtmosphereTP_alt: 'Atmosphere',
  icon_WaterTP_alt: 'Water',
  icon_VegetationTP_alt: 'Vegetation',
};

export function humanizeIdentifier(id: string): string {
  return id
    .replace(/_/g, ' ')
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/\s+/g, ' ')
    .trim();
}

export function resolveRelaunchedIconPath(
  rawPath: string | null | undefined,
): string | null {
  if (!rawPath) {
    return null;
  }
  const normalized = rawPath.trim().replace(/\\/g, '/');
  if (
    !normalized.startsWith('UI/') ||
    normalized.startsWith('UI/Encyclopedia/') ||
    normalized.startsWith('UI/Messages/')
  ) {
    return null;
  }
  return `relaunched/icons/${normalized.replace(/\.tga$/i, '.png')}`;
}

export function resolveSponsorLogoPath(
  logoId: string | null | undefined,
  logosById?: ReadonlyMap<string, { image: string | null }>,
): string | null {
  if (!logoId) {
    return null;
  }
  const logo = logosById?.get(logoId);
  return resolveRelaunchedIconPath(logo?.image ?? null);
}

export function formatRelaunchedText(
  text: string | null | undefined,
  context: RelaunchedTextContext = {},
): string {
  if (!text) {
    return '';
  }

  let out = String(text);

  // Resolve <name('BuildingTemplate','ResearchLab','display_name_pl')>
  out = out.replace(
    /<name\(\s*['"]([^'"]+)['"]\s*,\s*['"]([^'"]+)['"]\s*,\s*['"]([^'"]+)['"]\s*\)>/g,
    (_match, _kind: string, id: string, prop: string) => {
      const building = context.buildingsById?.get(id);
      if (building) {
        if (prop === 'display_name_pl' && building.display_name_pl) {
          return building.display_name_pl;
        }
        if (building.display_name) {
          return building.display_name;
        }
      }
      return humanizeIdentifier(id);
    },
  );

  // Resolve <buildinginfo('AtomicBattery')> using construction_cost when available
  out = out.replace(
    /<buildinginfo\(\s*['"]([^'"]+)['"]\s*\)>/g,
    (_match, id: string) => {
      const cost = context.buildingsById?.get(id)?.construction_cost;
      if (cost && Object.keys(cost).length > 0) {
        return Object.entries(cost)
          .map(([resource, amount]) => `${resource}: ${amount}`)
          .join(', ');
      }
      return '';
    },
  );

  // Resolve <resource(3000,'VegetationTP')>
  out = out.replace(
    /<resource\(\s*([^,]+?)\s*,\s*['"]([^'"]+)['"]\s*\)>/g,
    (_match, amount: string, type: string) => {
      const cleanType = humanizeIdentifier(type.replace(/TP$/, ''));
      return `${amount.trim()} ${cleanType}`.trim();
    },
  );

  // Resolve <percentWithSign(key)> and <abs(key)>
  out = out.replace(
    /<percentWithSign\(\s*([^)]+?)\s*\)>/g,
    (_match, key: string) => {
      const val = context.vars?.[key.trim()];
      if (val === null || val === undefined || val === '') {
        return '';
      }
      const num = Number(val);
      if (Number.isFinite(num)) {
        return `${num > 0 ? '+' : ''}${num}%`;
      }
      return String(val);
    },
  );

  out = out.replace(/<abs\(\s*([^)]+?)\s*\)>/g, (_match, key: string) => {
    const val = context.vars?.[key.trim()];
    if (val === null || val === undefined || val === '') {
      return '';
    }
    const num = Number(val);
    return Number.isFinite(num) ? String(Math.abs(num)) : String(val);
  });

  // Strip <if(...)> / </if> conditional wrappers
  out = out.replace(/<if\([^>]*\)>/gi, '').replace(/<\/if>/gi, '');

  // Replace simple variable tokens and known inline icons
  out = out.replace(/<([a-zA-Z_][a-zA-Z0-9_]*)>/g, (match, key: string) => {
    if (key in ICON_ALT_LABELS) {
      return ICON_ALT_LABELS[key];
    }
    if (context.vars && key in context.vars) {
      const val = context.vars[key];
      return val === null || val === undefined ? '' : String(val);
    }
    if (
      key === 'br' ||
      key === 'right' ||
      key === 'left' ||
      key === 'hide' ||
      key === 'center'
    ) {
      return '';
    }
    return match;
  });

  // Strip remaining formatting markup tags and empty parens
  out = out
    .replace(/<\/?(?:color|right|left|hide|image|text|style|center)[^>]*>/gi, '')
    .replace(/\(\s*\)/g, '')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  return out;
}

export function splitRelaunchedLines(
  text: string | null | undefined,
  context: RelaunchedTextContext = {},
): string[] {
  const cleaned = formatRelaunchedText(text, context);
  if (!cleaned) {
    return [];
  }
  return cleaned
    .split(/\r?\n/)
    .map((line) => line.replace(/^[•\-*]\s*/, '').trim())
    .filter(Boolean);
}
