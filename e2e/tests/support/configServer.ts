import { spawn, type ChildProcessByStdio } from "node:child_process";
import { once } from "node:events";
import { cp, mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import type { Readable } from "node:stream";

import { test as base } from "@playwright/test";

const CONFIG_SERVER_PORT = 8767;
/** Address the demo page connects to. */
export const CONFIG_SERVER_URL = `ws://localhost:${CONFIG_SERVER_PORT}`;
/** Token the config server is started with, and the demo page passes. Only these local tests use it. */
export const ACCESS_TOKEN = "e2e-token";

const SERVER_DIR: string = path.resolve(import.meta.dirname, "../../../servers/python");
const EXAMPLE_SCRIPT: string = path.join(SERVER_DIR, "examples", "serve_example.py");
const EXAMPLE_CONFIG_DIR: string = path.join(SERVER_DIR, "examples", "conf");
const READY_LINE = "Config server listening";
const START_TIMEOUT_MS = 30_000;

type ServerProcess = ChildProcessByStdio<null, null, Readable>;

/** Fixtures of a test that edits the example config through the demo page. */
export interface ConfigServerFixtures {
  /** Copy of the example config directory, served for this test only, whose files the edits are saved to. */
  readonly configDir: string;
}

/** The example server failed to start. */
export class ConfigServerStartError extends Error {
  override readonly name = "ConfigServerStartError";
}

/** Playwright's `test`, serving a fresh copy of the example config for each test. */
export const test = base.extend<ConfigServerFixtures>({
  // eslint-disable-next-line no-empty-pattern -- Playwright reads the fixtures this one needs, none, from the pattern.
  configDir: async ({}, use, testInfo) => {
    const configDir: string = await mkdtemp(path.join(tmpdir(), "hydra-ui-e2e-"));
    await cp(EXAMPLE_CONFIG_DIR, configDir, { recursive: true });
    const log: string[] = [];
    const server: ServerProcess = await startServer(configDir, log);
    try {
      await use(configDir);
    } finally {
      await stopServer(server);
      await testInfo.attach("config server log", { body: log.join(""), contentType: "text/plain" });
      await rm(configDir, { recursive: true, force: true });
    }
  },
});

export { expect } from "@playwright/test";

/**
 * Text of a file in the served config directory.
 *
 * @param configDir - The served directory.
 * @param relativePath - Path of the file under it, such as `config.yaml`.
 * @returns The file's text.
 */
export function readConfigFile(configDir: string, relativePath: string): Promise<string> {
  return readFile(path.join(configDir, relativePath), "utf8");
}

async function startServer(configDir: string, log: string[]): Promise<ServerProcess> {
  const server: ServerProcess = spawn(
    "uv",
    [
      "run",
      "--project",
      SERVER_DIR,
      "python",
      EXAMPLE_SCRIPT,
      ...["--config-dir", configDir, "--port", String(CONFIG_SERVER_PORT), "--token", ACCESS_TOKEN],
    ],
    { stdio: ["ignore", "ignore", "pipe"] },
  );
  // The server logs to standard error for as long as it runs; reading it all keeps the pipe from filling up.
  server.stderr.setEncoding("utf8");
  server.stderr.on("data", (chunk: string) => log.push(chunk));
  try {
    await waitUntilListening(server, log);
  } catch (error: unknown) {
    await stopServer(server);
    throw error;
  }
  return server;
}

function waitUntilListening(server: ServerProcess, log: readonly string[]): Promise<void> {
  return new Promise((resolve, reject) => {
    const timer: NodeJS.Timeout = setTimeout(() => {
      finish(new ConfigServerStartError(`The config server did not start in ${START_TIMEOUT_MS} ms:\n${log.join("")}`));
    }, START_TIMEOUT_MS);
    const onData = (): void => {
      if (log.join("").includes(READY_LINE)) {
        finish(undefined);
      }
    };
    const onExit = (code: number | null): void => {
      finish(new ConfigServerStartError(`The config server exited with code ${String(code)}:\n${log.join("")}`));
    };
    const onError = (error: Error): void => {
      finish(new ConfigServerStartError(`The config server could not be run with uv: ${error.message}`));
    };
    function finish(error: ConfigServerStartError | undefined): void {
      clearTimeout(timer);
      server.stderr.off("data", onData);
      server.off("exit", onExit);
      server.off("error", onError);
      if (error === undefined) {
        resolve();
      } else {
        reject(error);
      }
    }
    server.stderr.on("data", onData);
    server.on("exit", onExit);
    server.on("error", onError);
    onData();
  });
}

async function stopServer(server: ServerProcess): Promise<void> {
  if (server.exitCode !== null || server.signalCode !== null) {
    return;
  }
  const exited: Promise<unknown[]> = once(server, "exit");
  server.kill("SIGTERM");
  await exited;
}
