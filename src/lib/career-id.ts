// Create this utility file for ID encoding/decoding

/**
 * Simple encoding function to convert MongoDB _id to a URL-safe string
 */
export function encodeId(id: string): string {
  // Convert the ID to base64 and make URL safe
  return Buffer.from(id)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

/**
 * Decode the URL-safe string back to original ID
 */
export function decodeId(encoded: string): string {
  // Convert back from base64
  const base64 = encoded.replace(/-/g, '+').replace(/_/g, '/');
  return Buffer.from(base64, 'base64').toString('utf8');
}