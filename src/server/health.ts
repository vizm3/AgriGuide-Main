import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import type { HealthCheckResponse } from '../types/api.ts';

let cachedFfmpegResult: { value: boolean; checkedAt: number } | null = null;
const FFMPEG_CACHE_MS = 60_000;

export function getFfmpegBinary(): string {
  return process.env['FFMPEG_PATH']?.trim() || 'ffmpeg';
}

export function checkFfmpegAvailable(): boolean {
  const now = Date.now();
  if (
    cachedFfmpegResult &&
    (cachedFfmpegResult.value || now - cachedFfmpegResult.checkedAt < FFMPEG_CACHE_MS)
  ) {
    return cachedFfmpegResult.value;
  }

  let available = false;
  const bin = getFfmpegBinary();

  // Check via PATH (or FFMPEG_PATH) — works on Windows, macOS, and Linux
  try {
    execFileSync(bin, ['-version'], { stdio: 'ignore', timeout: 3000 });
    available = true;
  } catch {
    // Fallback for minimal server/container PATHs
    available =
      fs.existsSync('/usr/bin/ffmpeg') ||
      fs.existsSync('/usr/local/bin/ffmpeg') ||
      fs.existsSync('/opt/homebrew/bin/ffmpeg');
  }

  cachedFfmpegResult = { value: available, checkedAt: now };
  return available;
}

export function buildHealthPayload(env: NodeJS.ProcessEnv = process.env): HealthCheckResponse {
  const databaseConfigured = Boolean(
    env['SQL_HOST'] && env['SQL_USER'] && env['SQL_DB_NAME'],
  );
  const geminiConfigured = Boolean(env['GEMINI_API_KEY']);
  const vachanaConfigured = Boolean(env['VACHANA_API_KEY_ID']);
  const qdrantConfigured = Boolean(env['QDRANT_URL']);

  const ffmpegAvailable = checkFfmpegAvailable();

  return {
    status: 'ok',
    service: 'AgriGuide Advisory API',
    version: '1.0.0',
    phase: 'Phase 11 — Production Release & Documentation',
    runtime: 'node-express',
    timestamp: new Date().toISOString(),
    capabilities: {
      database_configured: databaseConfigured,
      gemini_configured: geminiConfigured,
      vachana_configured: vachanaConfigured,
      qdrant_configured: qdrantConfigured,
      ffmpeg_available: ffmpegAvailable,
    },
    supported_languages: [
      {
        code: 'en',
        label: 'English',
        text_supported: true,
        stt_verified: vachanaConfigured,
        tts_verified: vachanaConfigured && ffmpegAvailable,
      },
      {
        code: 'te',
        label: 'Telugu (తెలుగు)',
        text_supported: true,
        stt_verified: vachanaConfigured,
        tts_verified: vachanaConfigured && ffmpegAvailable,
      },
    ],
    rag_domains: ['agriculture', 'schemes', 'livestock'],
  };
}



// import { execFileSync } from 'node:child_process';
// import fs from 'node:fs';

// import fs from 'node:fs';
// import type { HealthCheckResponse } from '../types/api.ts';

// export function checkFfmpegAvailable(): boolean {
//   return fs.existsSync('/usr/bin/ffmpeg') || fs.existsSync('/usr/local/bin/ffmpeg');
// }

// export function buildHealthPayload(env: NodeJS.ProcessEnv = process.env): HealthCheckResponse {
//   const databaseConfigured = Boolean(
//     env['SQL_HOST'] && env['SQL_USER'] && env['SQL_DB_NAME'],
//   );
//   const geminiConfigured = Boolean(env['GEMINI_API_KEY']);
//   const vachanaConfigured = Boolean(env['VACHANA_API_KEY_ID']);
//   const qdrantConfigured = Boolean(env['QDRANT_URL']);

//   const ffmpegAvailable = checkFfmpegAvailable();

//   return {
//     status: 'ok',
//     service: 'AgriGuide Advisory API',
//     version: '1.0.0',
//     phase: 'Phase 11 — Production Release & Documentation',
//     runtime: 'node-express',
//     timestamp: new Date().toISOString(),
//     capabilities: {
//       database_configured: databaseConfigured,
//       gemini_configured: geminiConfigured,
//       vachana_configured: vachanaConfigured,
//       qdrant_configured: qdrantConfigured,
//       ffmpeg_available: ffmpegAvailable,
//     },
//     supported_languages: [
//       {
//         code: 'en',
//         label: 'English',
//         text_supported: true,
//         stt_verified: vachanaConfigured,
//         tts_verified: vachanaConfigured && ffmpegAvailable,
//       },
//       {
//         code: 'te',
//         label: 'Telugu (తెలుగు)',
//         text_supported: true,
//         stt_verified: vachanaConfigured,
//         tts_verified: vachanaConfigured && ffmpegAvailable,
//       },
//     ],
//     rag_domains: ['agriculture', 'schemes', 'livestock'],
//   };
// }
