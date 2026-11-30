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
  `);

  const selectState = database.prepare("SELECT section, payload, updated_at FROM merchant_state WHERE merchant_id = ?");
  const upsertState = database.prepare(`
    INSERT INTO merchant_state (merchant_id, section, payload, updated_at)
    VALUES (?, ?, ?, ?)
    ON CONFLICT (merchant_id, section) DO UPDATE SET payload = excluded.payload, updated_at = excluded.updated_at
  `);
  const deleteState = database.prepare("DELETE FROM merchant_state WHERE merchant_id = ?");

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

  return { database, getState, saveState, clearState };
}

module.exports = { SECTIONS, createStore };
