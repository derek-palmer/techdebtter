import { describe, expect, it } from "vitest";
import { execProcessRunner } from "../../src/adapters/process.js";

describe("execProcessRunner", () => {
  it("reports failure with string output when the command does not exist", async () => {
    const result = await execProcessRunner.run(
      "techdebtter-command-that-does-not-exist",
      [],
    );

    expect(result.exitCode).not.toBe(0);
    expect(result.stdout).toBe("");
    expect(result.stderr).toBe("");
  });

  it("reports failure when a signal terminates the command", async () => {
    const result = await execProcessRunner.run(process.execPath, [
      "-e",
      "process.kill(process.pid, 'SIGKILL')",
    ]);

    expect(result.exitCode).not.toBe(0);
  });

  it("preserves the exit code of a completed command", async () => {
    const result = await execProcessRunner.run(process.execPath, [
      "-e",
      "process.exit(3)",
    ]);

    expect(result.exitCode).toBe(3);
  });
});
