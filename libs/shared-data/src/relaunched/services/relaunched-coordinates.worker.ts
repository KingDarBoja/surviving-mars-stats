/// <reference lib="webworker" />
import type { CompactMapCoordinatesDataset } from '../schemas/relaunched.schemas';
import { hydrateCompactCoordinates } from './hydrate-compact-coordinates';

addEventListener(
  'message',
  ({ data }: MessageEvent<{ dataset: CompactMapCoordinatesDataset }>) => {
    try {
      const rows = hydrateCompactCoordinates(data.dataset);
      postMessage({ rows, error: null });
    } catch (err) {
      postMessage({
        rows: [],
        error:
          err instanceof Error
            ? err.message
            : 'Failed to hydrate compact map coordinates',
      });
    }
  },
);
