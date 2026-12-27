import test from "node:test";
import assert from "node:assert";
import { handleCli } from "../mcp-server.js";

test("handleCli", async (t) => {
  let originalConsoleError;
  let originalConsoleLog;
  let originalExitCode;

  t.beforeEach(() => {
    originalConsoleError = console.error;
    originalConsoleLog = console.log;
    originalExitCode = process.exitCode;
  });

  t.afterEach(() => {
    console.error = originalConsoleError;
    console.log = originalConsoleLog;
    process.exitCode = originalExitCode;
  });

  await t.test(
    "unknown subcommand sets exitCode to 1 and prints error",
    async () => {
      const errorLogs = [];
      console.error = (...args) => errorLogs.push(args.join(" "));
      const logLogs = [];
      console.log = (...args) => logLogs.push(args.join(" "));

      // reset exitCode just in case
      process.exitCode = undefined;

      await handleCli(["nonexistent-command"]);

      assert.strictEqual(process.exitCode, 1, "process.exitCode should be 1");
      assert.match(
        errorLogs.join("\n"),
        /\[seerxo\] Unknown command: nonexistent-command[\s\S]*seerxo --help/,
      );
      assert.deepEqual(logLogs, [], "stdout stays empty, so a script does not read help as a result");
    },
  );
});
