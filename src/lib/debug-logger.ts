import { appendFile } from 'node:fs/promises';

const LOG_FILE_PATH = process.env.DEBUG_LOG_PATH || 'debug.log';

const serialize = (data: unknown) => {
  try {
    return JSON.stringify(data, null, 2);
  } catch {
    return String(data);
  }
};

export async function debugLog(message: string, context?: Record<string, unknown>) {
  const timestamp = new Date().toISOString();
  const lines = [`[${timestamp}] ${message}`];

  if (context && Object.keys(context).length > 0) {
    lines.push(serialize(context));
  }

  lines.push('');

  try {
    await appendFile(LOG_FILE_PATH, lines.join('\n'));
  } catch (error) {
    console.error('[debugLog] Failed to write log', error);
  }
}
