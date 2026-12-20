import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import {
  renderTeamEntry,
  teamToken,
  teamEntryPlugin,
} from "../server/teamEntry.js";

const token = "a".repeat(43);
const shell = await readFile(new URL("../index.html", import.meta.url), "utf8");

test("the initial invite HTML exposes only the chat install target before JavaScript runs", () => {
  const html = renderTeamEntry(shell, token);
  assert.match(
    html,
    new RegExp(`rel="manifest" href="/team-manifest/${token}"`),
  );
  assert.doesNotMatch(
    html,
    /manifest\.webmanifest|apple-touch-icon\.png|<title>INDEX12<|og:url" content="https:\/\/index12.com\/"/,
  );
  assert.match(html, /<title>Chat<\/title>/);
  assert.match(html, /apple-mobile-web-app-title" content="Chat"/);
  assert.match(html, /apple-touch-icon"[^>]+href="\/chat-180.png"/);
  assert.match(shell, /rel="manifest" href="\/manifest.webmanifest"/);
});

test("invite paths, including trailing slashes, preserve tokens and exclude other routes", () => {
  assert.equal(teamToken("/team/" + token), token);
  assert.equal(teamToken("/team/" + token + "/"), token);
  for (const path of ["/", "/mobile", "/team/a", "/team/" + token + "/other"])
    assert.equal(teamToken(path), null);
  for (const value of [
    undefined,
    [token],
    "<script>alert(1)</script>",
    "../" + token,
  ])
    assert.throws(() => renderTeamEntry(shell, value));
});

test("development serves the same install metadata as the production entry function", () => {
  const transform = teamEntryPlugin().transformIndexHtml.handler;
  assert.equal(
    transform(shell, {
      path: "/index.html",
      originalUrl: "/team/" + token + "/?reset=secret",
    }),
    renderTeamEntry(shell, token),
  );
  assert.equal(transform(shell, { path: "/index.html" }), shell);
});

test("the Render chat entry loads the hashed Vite build and does not fall back to an older release", () => {
  const emitted = [];
  const ctx = {
    emitFile(asset) { emitted.push(asset); },
    error(message) { throw Error(message); },
  };
  const plugin = teamEntryPlugin();
  assert.throws(() => plugin.generateBundle.call(ctx, {}, {}), /Missing web entry/);
  const entry = {
    type: "chunk", isEntry: true, facadeModuleId: "/project/index.html",
    fileName: "assets/index-fixture.js",
  };
  plugin.generateBundle.call(ctx, {}, { [entry.fileName]: entry });
  assert.deepEqual(emitted, [{
    type: "asset", fileName: "team-start.js", source: 'import "/assets/index-fixture.js";',
  }]);
});
