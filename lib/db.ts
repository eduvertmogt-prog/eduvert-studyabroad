import type { OutboxSql } from "./crm-outbox";
import { neon, neonConfig } from "@neondatabase/serverless";

export function sql() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL is not set");
  }
  // Local testing only: route the HTTP driver to a stand-in for Neon in front of a local Postgres. Unset when deployed.
  const localEndpoint = process.env.NEON_FETCH_ENDPOINT;
  if (localEndpoint) neonConfig.fetchEndpoint = localEndpoint;
  return neon(url);
}

/** The same connection as a (text, params) runner, for the CRM outbox. */
export function outboxSql(): OutboxSql {
  const db = sql();
  return (query, params = []) => db.query(query, params) as Promise<Record<string, unknown>[]>;
}
