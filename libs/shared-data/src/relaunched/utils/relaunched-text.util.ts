export type RelaunchedTextContext = {
  buildingsById?: ReadonlyMap<
    string,
    { display_name?: string | null; display_name_pl?: string | null }
  >;
  vars?: Record<string, string | number | null | undefined>;
};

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
      return id.replace(/([a-z])([A-Z])/g, '$1 $2');
    },
  );

  // Replace simple variable tokens such as <cargo>, <param1>, etc.
  out = out.replace(/<([a-zA-Z_][a-zA-Z0-9_]*)>/g, (match, key: string) => {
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

  // Strip formatting markup tags
  out = out
    .replace(/<\/?(?:color|right|left|hide|image|text|style|center)[^>]*>/gi, '')
    .replace(/\(\)/g, '')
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
