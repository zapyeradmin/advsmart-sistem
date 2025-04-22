import { Pool, neonConfig } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-serverless';
import ws from "ws";
import * as schema from "@shared/schema";

neonConfig.webSocketConstructor = ws;

// For SQLite in MVP phase, but setup for potential Postgres in the future
const dbUrl = process.env.DATABASE_URL;

export let pool: Pool | null = null;
export let db: any = null;

if (dbUrl) {
  try {
    pool = new Pool({ connectionString: dbUrl });
    db = drizzle({ client: pool, schema });
    console.log("PostgreSQL database connected successfully");
  } catch (error) {
    console.error("Failed to connect to PostgreSQL database:", error);
  }
} else {
  console.log("No DATABASE_URL provided, using in-memory storage");
}
