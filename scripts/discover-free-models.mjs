#!/usr/bin/env node
/**
 * Free-model discovery watcher — scheduled half of the dynamic free-model
 * architecture.
 *
 * OpenRouter rotates its free model list every few days. This script:
 *
 *   1. fetches OpenRouter's PUBLIC model catalog (no credentials),
 *   2. keeps zero-price text-output models, ranked tool-capable first then
 *      newest (rank is deterministic so an unchanged catalog is a no-op),
 *   3. rewrites ONLY the OpenRouter `models` array (and a fallback
 *      `defaultModel` when the curated one disappeared) in LLM.json.
 *
 * All other provider entries are preserved untouched. The scheduled GitHub
 * Actions workflow commits the updated LLM.json, and installed clients pick
 * it up through remote-preset sync (GitHub raw CDN + per-client cache) — zero
 * servers to operate.
 *
 * Exit code 0 always; "changed=yes|no" tells the workflow whether a commit is
 * needed.
 */

import { readFile, writeFile } from "node:fs/promises";

const CONFIG_PATH = new URL("../LLM.json", import.meta.url);
const FETCH_TIMEOUT_MS = 15_000;

async function fetchJson(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      headers: { Accept: "application/json" },
      signal: controller.signal,
    });
    if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

async function discoverOpenRouter() {
  const json = await fetchJson("https://openrouter.ai/api/v1/models");
  if (!Array.isArray(json.data)) return [];
  const models = json.data
    .filter((m) => m && typeof m === "object")
    .filter(
      (m) =>
        Number(m.pricing?.prompt) === 0 &&
        Number(m.pricing?.completion) === 0,
    )
    // Exclude media-generation models (audio/image/video outputs) — the
    // catalog includes free music/image generators that cannot chat.
    .filter((m) => {
      const outputs = m.architecture?.output_modalities;
      if (!Array.isArray(outputs) || outputs.length === 0) return true;
      return outputs.every((o) => o === "text");
    })
    .map((m) => ({
      modelId: String(m.id),
      tools: Array.isArray(m.supported_parameters)
        && m.supported_parameters.includes("tools"),
      createdAt: typeof m.created === "number" ? m.created : undefined,
      contextWindow:
        typeof m.context_length === "number" ? m.context_length : undefined,
    }));
  models.sort(
    (a, b) =>
      Number(b.tools) - Number(a.tools) ||
      (b.createdAt ?? 0) - (a.createdAt ?? 0) ||
      (b.contextWindow ?? 0) - (a.contextWindow ?? 0) ||
      a.modelId.localeCompare(b.modelId),
  );
  return models;
}

// -- Main --------------------------------------------------------------------

async function main() {
  const raw = await readFile(CONFIG_PATH, "utf8");
  const config = JSON.parse(raw);
  if (!Array.isArray(config.providers)) throw new Error("LLM.json has no providers array");

  let openRouter = [];
  try {
    openRouter = await discoverOpenRouter();
  } catch (err) {
    console.log(`source failure (kept previous OpenRouter config): ${err.message ?? err}`);
  }

  let changed = false;

  for (const provider of config.providers) {
    if (provider.name !== "OpenRouter" || openRouter.length === 0) continue;
    const ids = openRouter.map((m) => m.modelId);
    if (JSON.stringify(provider.models ?? []) !== JSON.stringify(ids)) {
      provider.models = ids;
      changed = true;
    }
    if (!ids.includes(provider.defaultModel)) {
      provider.defaultModel = ids[0];
      changed = true;
    }
  }

  if (!changed) {
    console.log("changed=no");
    return;
  }

  config.lastUpdated = new Date().toISOString().slice(0, 10);
  const output = `${JSON.stringify(config, null, 2)}\n`;
  await writeFile(CONFIG_PATH, output, "utf8");
  console.log(`changed=yes (OpenRouter free: ${openRouter.length})`);
}

main().catch((err) => {
  console.error("discovery failed:", err);
  // Never fail the CI job — a retry happens on the next schedule.
  process.exit(0);
});
