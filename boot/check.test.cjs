// SPDX-License-Identifier: MIT
// These exercise the real command loop with stub system info, never the VM's init.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");

function run(shell, args, input = "") {
  const result = spawnSync(shell, args, {cwd: __dirname, encoding: "utf8", input, timeout: 5000});
  if (result.error) throw result.error;
  return result;
}

test("boot scripts parse without building or mounting anything", () => {
  for (const [shell, file] of [["bash", "build.sh"], ["sh", "init"], ["sh", "console.sh"]]) {
    const result = run(shell, ["-n", file]);
    assert.equal(result.status, 0, result.stderr);
  }
});

function session(input) {
  return run("sh", ["-ec", `
    . ./console.sh
    firmware=test kernel=stub
    show_profile() { cat singularity.toml; }
    show_system() { echo "stub system"; }
    console
  `], input);
}

test("console returns both complete orbit partitions, profile and system info", () => {
  const {status, stdout, stderr} = session("36\n37\np\ni\n0\n");
  assert.equal(status, 0, stderr);
  assert.match(stdout, /SINGULARITY_READY test stub/);
  assert.match(stdout, /step=36 reached=100 cycles=12\n/);
  assert.match(stdout, /step=37 reached=1200 cycles=1\n/);
  assert.match(stdout, /host = "singularity"/);
  assert.match(stdout, /telemetry = false\nauto_reboot = false/);
  assert.match(stdout, /stub system/);
  assert.match(stdout, /SINGULARITY_HALT\n$/);
});

test("unknown commands do not execute or power off and EOF is not shutdown", () => {
  const {status, stdout} = session("38\n36; echo untrusted\n");
  assert.equal(status, 1);
  assert.match(stdout, /36 \/ 37 \/ p \/ i \/ 0/);
  assert.doesNotMatch(stdout, /untrusted|SINGULARITY_ORBIT|SINGULARITY_HALT/);
});
