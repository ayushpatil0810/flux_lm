import { Pool } from "pg";
import { env as runtimeEnv } from "node:process";
import {
  CHECKPOINT_SCHEMA,
  CHECKPOINT_TABLES,
  researchCheckpointer,
} from "../server/modules/chat/research-checkpoint";

const connectionString = runtimeEnv.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL is required");

const pool = new Pool({ connectionString });
try {
  const prune = process.argv.includes("--prune");
  if (!prune) await researchCheckpointer(pool).setup();

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    for (const table of CHECKPOINT_TABLES) {
      const qualified = `"${CHECKPOINT_SCHEMA}"."${table}"`;
      if (prune) {
        await client.query(`DELETE FROM ${qualified} AS checkpoint
          USING public.message AS turn
          WHERE checkpoint.thread_id = turn.id
          AND turn.created_at < now() - interval '25 hours'`);
      } else {
        await client.query(`DO $$
          BEGIN
            ALTER TABLE ${qualified}
              ADD CONSTRAINT flux_research_turn_fk FOREIGN KEY (thread_id)
              REFERENCES public.message(id) ON DELETE CASCADE;
          EXCEPTION WHEN duplicate_object THEN NULL;
          END $$;`);
      }
    }
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
  console.log(
    prune
      ? "Expired research checkpoints removed."
      : "Research checkpoints are ready.",
  );
} finally {
  await pool.end();
}
