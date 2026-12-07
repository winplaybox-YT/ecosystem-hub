import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";

const dir = new URL("../supabase/migrations/", import.meta.url);
const files = readdirSync(dir).filter((f) => f.endsWith(".sql")).sort();

test("ledger status RPC returns every key the old and new pipelines read", () => {
  const sql = readFileSync(new URL("20261208000100_channel_posts_status_meta.sql", dir), "utf8");
  for (const key of ["channel", "date", "slot", "n", "status", "youtube_id", "social", "meta"]) {
    assert.match(sql, new RegExp(`'${key}', c\\.${key}`), key);
  }
});

test("every ledger migration keeps functions service-role only", () => {
  for (const f of files) {
    const sql = readFileSync(new URL(f, dir), "utf8");
    for (const [, sig] of sql.matchAll(/create or replace function (public\.\w+\([^)]*\))/gi)) {
      const types = sig.replace(/\w+ (\w+)/g, "$1");
      assert.ok(sql.includes(`revoke all on function ${types} from public, anon, authenticated`), `${f}: revoke ${types}`);
      assert.ok(sql.includes(`grant execute on function ${types} to service_role`), `${f}: grant ${types}`);
    }
  }
});
