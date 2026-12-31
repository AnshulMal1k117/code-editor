import test from "node:test";
import assert from "node:assert/strict";
import { executeCode } from "../src/api.js";
import { CODE_SNIPPETS, LANGUAGE_VERSIONS } from "../src/constants.js";

test("LANGUAGE_VERSIONS and CODE_SNIPPETS define matching languages", () => {
  const versionKeys = Object.keys(LANGUAGE_VERSIONS).sort();
  const snippetKeys = Object.keys(CODE_SNIPPETS).sort();

  assert.deepEqual(snippetKeys, versionKeys);
  for (const lang of versionKeys) {
    assert.match(LANGUAGE_VERSIONS[lang], /^\d+\.\d+\.\d+$/);
    assert.ok(CODE_SNIPPETS[lang].trim().length > 0, `${lang} snippet is empty`);
  }
});

test("executeCode posts the expected payload to /execute", async () => {
  let capturedUrl = null;
  let capturedBody = null;
  const mockClient = {
    async post(url, body) {
      capturedUrl = url;
      capturedBody = body;
      return { data: { run: { output: "Sum: 5\n", stderr: "", code: 0 } } };
    },
  };

  const result = await executeCode("python", CODE_SNIPPETS.python, mockClient);

  assert.equal(capturedUrl, "/execute");
  assert.deepEqual(capturedBody, {
    language: "python",
    version: LANGUAGE_VERSIONS.python,
    files: [{ content: CODE_SNIPPETS.python }],
  });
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
