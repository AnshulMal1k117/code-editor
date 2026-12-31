import test from "node:test";
import assert from "node:assert/strict";
import { executeCode, formatExecutionError } from "../src/api.js";
import { CODE_SNIPPETS, LANGUAGE_META, LANGUAGE_VERSIONS } from "../src/constants.js";

test("LANGUAGE_VERSIONS, LANGUAGE_META, and CODE_SNIPPETS define matching languages", () => {
  const versionKeys = Object.keys(LANGUAGE_VERSIONS).sort();
  const metaKeys = Object.keys(LANGUAGE_META).sort();
  const snippetKeys = Object.keys(CODE_SNIPPETS).sort();

  assert.deepEqual(snippetKeys, versionKeys);
  assert.deepEqual(metaKeys, versionKeys);
  for (const lang of versionKeys) {
    assert.match(LANGUAGE_VERSIONS[lang], /^\d+\.\d+\.\d+$/);
    assert.ok(CODE_SNIPPETS[lang].trim().length > 0, `${lang} snippet is empty`);
    assert.ok(LANGUAGE_META[lang].label.length > 0, `${lang} label is empty`);
    assert.ok(LANGUAGE_META[lang].filename.length > 0, `${lang} filename is empty`);
  }
});

test("executeCode posts the expected payload and AbortSignal to /execute", async () => {
  let capturedUrl = null;
  let capturedBody = null;
  let capturedConfig = null;
  const mockClient = {
    async post(url, body, config) {
      capturedUrl = url;
      capturedBody = body;
      capturedConfig = config;
      return { data: { run: { output: "Sum: 5\n", stdout: "Sum: 5\n", stderr: "", code: 0 } } };
    },
  };

  const result = await executeCode("python", CODE_SNIPPETS.python, mockClient);

  assert.equal(capturedUrl, "/execute");
  assert.deepEqual(capturedBody, {
    language: "python",
    version: LANGUAGE_VERSIONS.python,
    files: [{ content: CODE_SNIPPETS.python }],
  });
  assert.ok(capturedConfig?.signal instanceof AbortSignal);
  assert.equal(capturedConfig.signal.aborted, false);
  assert.equal(result.run.output, "Sum: 5\n");
});

test("executeCode rejects unsupported languages before calling API", async () => {
  let called = false;
  const mockClient = {
    async post() {
      called = true;
      return { data: {} };
    },
  };

  await assert.rejects(
    () => executeCode("ruby", "puts 'hi'", mockClient),
    /Unsupported language: ruby/
  );
  assert.equal(called, false);
});

test("executeCode aborts with timeout error when request exceeds timeoutMs", async () => {
  const slowClient = {
    post(_url, _body, config) {
      return new Promise((_, reject) => {
        config.signal.addEventListener("abort", () => {
          const err = new Error("Aborted");
          err.name = "AbortError";
          reject(err);
        });
      });
    },
  };

  await assert.rejects(
    () => executeCode("javascript", "while(true){}", slowClient, { timeoutMs: 25 }),
    (error) => {
      assert.equal(error.name, "AbortError");
      assert.match(error.message, /timed out/i);
      return true;
    }
  );
});

test("formatExecutionError returns clear messages for timeout, rate limit, network, and API errors", () => {
  assert.match(formatExecutionError({ name: "AbortError" }, 15000), /15s/);
  assert.match(formatExecutionError({ response: { status: 429 } }), /rate limit/i);
  assert.match(
    formatExecutionError({ response: { status: 503, data: { message: "Maintenance" } } }),
    /503.*Maintenance/
  );
  assert.match(
    formatExecutionError({ code: "ERR_NETWORK", message: "Network Error" }),
    /internet connection/i
  );
});
