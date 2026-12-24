/// <reference lib="webworker" />
import Papa from 'papaparse';

addEventListener('message', ({ data }: MessageEvent<{ csvText: string }>) => {
  try {
    const parsed = Papa.parse(data.csvText, {
      skipEmptyLines: true,
      header: true,
      dynamicTyping: true,
    });
    postMessage({ rows: parsed.data, error: null });
  } catch (err) {
    postMessage({
      rows: [],
      error: err instanceof Error ? err.message : 'Failed to parse CSV data',
    });
  }
});
