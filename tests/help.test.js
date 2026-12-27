import { afterEach, beforeEach, describe, it, mock } from "node:test";
import assert from "node:assert/strict";
import { handleCli } from "../mcp-server.js";
import { closestCommand } from "../src/help.js";

const text = (method) => method.mock.calls.map(({ arguments: [line] }) => line).join("\n");

describe("command help", () => {
  let exitCode;
  beforeEach(() => {
    exitCode = process.exitCode;
    mock.method(console, "log", () => {});
    mock.method(console, "error", () => {});
    mock.method(globalThis, "fetch", async () => assert.fail("help must not use the network"));
  });
  afterEach(() => {
    mock.restoreAll();
    process.exitCode = exitCode;
  });

  // update and logout are left out on purpose: if this breaks, they would change the computer that runs the test.
  for (const command of ["login", "status", "quota", "configure", "generate", "batch", "analyze", "audit", "optimize", "keywords", "skill"]) {
    it(`${command} --help explains the command and does not run it`, async () => {
      await handleCli([command, "--help"]);
      assert.match(text(console.log), /Usage:\n {2}seerxo /);
      assert.equal(console.error.mock.callCount(), 0);
    });
  }

  it("help <command> says the same as <command> --help", async () => {
    await handleCli(["help", "generate"]);
    assert.match(text(console.log), /seerxo generate --product/);
  });

  it("suggests the command that was probably meant", async () => {
    await handleCli(["genrate"]);
    assert.match(text(console.error), /Did you mean "seerxo generate"\?/);
    assert.equal(closestCommand("foo"), null);
  });
});
