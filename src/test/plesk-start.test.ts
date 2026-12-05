// Tests use only synthetic environment values and a temporary HTTP fixture.
// They never read the project's .env or start a real application/account.
import { afterEach, describe, expect, it } from "vitest";
import { spawn, type ChildProcess } from "node:child_process";
import { copyFileSync, mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { once } from "node:events";

const directories: string[] = [];
const children: ChildProcess[] = [];

afterEach(() => {
  for (const child of children.splice(0)) child.kill();
  for (const directory of directories.splice(0)) {
    rmSync(directory, { recursive: true, force: true });
  }
});

function fixture(withServer: boolean) {
  const directory = mkdtempSync(join(tmpdir(), "teranga-plesk-"));
  directories.push(directory);
  copyFileSync(resolve("app.cjs"), join(directory, "app.cjs"));
  if (withServer) {
    mkdirSync(join(directory, ".output/server"), { recursive: true });
    writeFileSync(
      join(directory, ".output/server/index.mjs"),
      `import { createServer } from 'node:http';
const server = createServer((req, res) => {
  res.setHeader('content-type', 'application/json');
  res.end(JSON.stringify({
    path: req.url,
    localLoaded: process.env.PLESK_TEST_LOCAL === 'synthetic-local',
    configuredPreserved: process.env.PLESK_TEST_CONFIGURED === 'synthetic-plesk'
  }));
});
server.listen(0, '127.0.0.1', () => {
  process.send?.({ port: server.address().port });
});`,
    );
  }
  return directory;
}

function launch(directory: string) {
  const child = spawn(process.execPath, [join(directory, "app.cjs")], {
    cwd: tmpdir(),
    // Deliberately do not inherit the workspace environment or credentials.
    env: { PLESK_TEST_CONFIGURED: "synthetic-plesk" },
    stdio: ["ignore", "pipe", "pipe", "ipc"],
  });
  children.push(child);
  return child;
}

describe("Plesk Node startup", () => {
  it("loads local configuration without replacing Plesk configuration, then serves a direct URL", async () => {
    const directory = fixture(true);
    writeFileSync(
      join(directory, ".env"),
      "PLESK_TEST_LOCAL=synthetic-local\nPLESK_TEST_CONFIGURED=synthetic-file\n",
    );
    const child = launch(directory);
    const [message] = await once(child, "message");
    const port = (message as { port: number }).port;
    const response = await fetch(`http://127.0.0.1:${port}/a-propos`);
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      path: "/a-propos",
      localLoaded: true,
      configuredPreserved: true,
    });
  });

  it("starts without a local environment file using Plesk configuration", async () => {
    const child = launch(fixture(true));
    const [message] = await once(child, "message");
    const port = (message as { port: number }).port;
    const response = await fetch(`http://127.0.0.1:${port}/`);
    expect(await response.json()).toEqual({
      path: "/",
      localLoaded: false,
      configuredPreserved: true,
    });
  });

  it("fails clearly when the Node production output has not been built", async () => {
    const child = launch(fixture(false));
    let stderr = "";
    child.stderr?.on("data", (chunk: Buffer) => {
      stderr += chunk.toString();
    });
    const [code] = await once(child, "exit");
    expect(code).toBe(1);
    expect(stderr).toContain("npm run build:plesk");
    expect(stderr).not.toContain("synthetic-plesk");
  });
});
