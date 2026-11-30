"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { DatabaseSync } = require("node:sqlite");

const SECTIONS = Object.freeze([
  "inventory",
  "settings",
  "orders",
  "creditBook",
  "cart",
  "discount",
  "negotiations"
]);

function createStore(databasePath = process.env.SQLITE_PATH || path.join(__dirname, "..", "data", "marketvoice.sqlite")) {
  if (databasePath !== ":memory:") fs.mkdirSync(path.dirname(databasePath), { recursive: true });
  const database = new DatabaseSync(databasePath);
  database.exec("PRAGMA foreign_keys = ON; PRAGMA journal_mode = WAL; PRAGMA busy_timeout = 5000;");
  database.exec(`
    CREATE TABLE IF NOT EXISTS merchant_state (
      merchant_id TEXT NOT NULL,
      section TEXT NOT NULL,
      payload TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      PRIMARY KEY (merchant_id, section)
    ) STRICT;
    CREATE INDEX IF NOT EXISTS merchant_state_updated_idx ON merchant_state(updated_at);
    CREATE TABLE IF NOT EXISTS agent_runs (
      id TEXT PRIMARY KEY,
      merchant_id TEXT NOT NULL,
      message TEXT NOT NULL,
      agent TEXT NOT NULL,
      intent TEXT NOT NULL,
      source TEXT NOT NULL,
      status TEXT NOT NULL,
      trace TEXT NOT NULL,
      latency_ms INTEGER NOT NULL,
      created_at TEXT NOT NULL
    ) STRICT;
    CREATE INDEX IF NOT EXISTS agent_runs_merchant_created_idx ON agent_runs(merchant_id, created_at DESC);
  `);

  const selectState = database.prepare("SELECT section, payload, updated_at FROM merchant_state WHERE merchant_id = ?");
  const upsertState = database.prepare(`
    INSERT INTO merchant_state (merchant_id, section, payload, updated_at)
    VALUES (?, ?, ?, ?)
    ON CONFLICT (merchant_id, section) DO UPDATE SET payload = excluded.payload, updated_at = excluded.updated_at
  `);
  const deleteState = database.prepare("DELETE FROM merchant_state WHERE merchant_id = ?");
  const insertAgentRun = database.prepare(`
    INSERT INTO agent_runs (id, merchant_id, message, agent, intent, source, status, trace, latency_ms, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const selectAgentRuns = database.prepare(`
    SELECT id, message, agent, intent, source, status, trace, latency_ms AS latencyMs, created_at AS createdAt
    FROM agent_runs WHERE merchant_id = ? ORDER BY created_at DESC LIMIT ?
  `);

  function getState(merchantId) {
    const state = {};
    let updatedAt = null;
    for (const row of selectState.all(String(merchantId))) {
      if (!SECTIONS.includes(row.section)) continue;
      state[row.section] = JSON.parse(row.payload);
      if (!updatedAt || row.updated_at > updatedAt) updatedAt = row.updated_at;
    }
    return { state, updatedAt };
  }

  function saveState(merchantId, state) {
    if (!state || typeof state !== "object" || Array.isArray(state)) throw new Error("State must be an object");
    const entries = SECTIONS.filter(section => Object.hasOwn(state, section)).map(section => {
      const payload = JSON.stringify(state[section]);
      if (payload.length > 5_000_000) throw new Error(`${section} exceeds the 5 MB prototype limit`);
      return [section, payload];
    });
    if (!entries.length) throw new Error("No supported state sections supplied");
    const updatedAt = new Date().toISOString();
    database.exec("BEGIN IMMEDIATE");
    try {
      for (const [section, payload] of entries) upsertState.run(String(merchantId), section, payload, updatedAt);
      database.exec("COMMIT");
    } catch (error) {
      database.exec("ROLLBACK");
      throw error;
    }
    return { updatedAt, sections: entries.map(([section]) => section) };
  }

  function clearState(merchantId) {
    return { deleted: Number(deleteState.run(String(merchantId)).changes) };
  }

  function recordAgentRun(merchantId, run) {
    const id = run.id || require("node:crypto").randomUUID();
    const createdAt = new Date().toISOString();
    insertAgentRun.run(
      id,
      String(merchantId),
      String(run.message || "").slice(0, 4000),
      String(run.agent || "clarification"),
      String(run.intent || "UNKNOWN"),
      String(run.source || "deterministic"),
      String(run.status || "completed"),
      JSON.stringify(run.trace || []),
      Math.max(0, Math.round(Number(run.latencyMs || 0))),
      createdAt
    );
    return { id, createdAt };
  }

  function listAgentRuns(merchantId, limit = 20) {
    return selectAgentRuns.all(String(merchantId), Math.min(100, Math.max(1, Number(limit) || 20))).map(row => ({
      ...row,
      trace: JSON.parse(row.trace)
    }));
  }

  return { database, getState, saveState, clearState, recordAgentRun, listAgentRuns };
}

module.exports = { SECTIONS, createStore };
