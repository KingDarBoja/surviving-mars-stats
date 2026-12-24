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

export function splitRelaunchedLines(
  text: string | null | undefined,
): string[] {
  if (!text) {
    return [];
  }
  return text
    .split(/\r?\n/)
    .map((line) => line.replace(/^[•\-*]\s*/, '').trim())
    .filter(Boolean);
}
