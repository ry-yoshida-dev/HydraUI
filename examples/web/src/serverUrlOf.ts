/** Server the page connects to when none is configured. */
export const DEFAULT_SERVER_URL = "ws://localhost:8766";

/**
 * Address of the config server from configured values: the `VITE_CONFIG_SERVER_URL` environment variable, and the
 * token from the `HYDRA_UI_TOKEN` environment variable or the page's address.
 *
 * @param configured - Address as configured; undefined or empty when none is.
 * @param token - Access token the server was started with, added as the `token` query parameter; undefined or empty
 *   when the address already carries it.
 * @returns A `ws:` or `wss:` URL.
 * @throws TypeError when a value is not text or the address is not a WebSocket URL.
 */
export function serverUrlOf(configured: unknown, token?: unknown): string {
  if (token !== undefined && typeof token !== "string") {
    throw new TypeError(`The access token must be text, not ${typeof token}`);
  }
  const url: URL = new URL(address(configured));
  if (token !== undefined && token !== "") {
    url.searchParams.set("token", token);
  }
  return url.href;
}

function address(configured: unknown): string {
  if (configured === undefined || configured === "") {
    return DEFAULT_SERVER_URL;
  }
  if (typeof configured !== "string") {
    throw new TypeError(`The config server address must be text, not ${typeof configured}`);
  }
  if (!URL.canParse(configured)) {
    throw new TypeError(`The config server address must be a URL: ${configured}`);
  }
  const protocol: string = new URL(configured).protocol;
  if (protocol !== "ws:" && protocol !== "wss:") {
    throw new TypeError(`The config server address must be a ws: or wss: URL: ${configured}`);
  }
  return configured;
}
