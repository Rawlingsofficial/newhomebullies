import "server-only";
import { neon, type NeonQueryFunction } from "@neondatabase/serverless";
import { promises as fs } from "node:fs";
import path from "node:path";
import { seed } from "./seed";
import type { Message, Parent, Puppy, Review, Settings, SiteData } from "./types";

/**
 * Storage for puppies, parents and contact settings.
 *
 * - With DATABASE_URL set (Neon), everything lives in Postgres. Tables are
 *   created and seeded automatically on first use.
 * - Without it, local development uses a JSON file in .data/ so the admin
 *   works before the database is connected. In production without a
 *   database the site shows the seed content read-only.
 */

export const hasDatabase = Boolean(process.env.DATABASE_URL);
const isProd = process.env.NODE_ENV === "production";

/** True when the admin can save changes in this environment. */
export const canWrite = hasDatabase || !isProd;

// ---------------------------------------------------------------- Neon ---

let sqlClient: NeonQueryFunction<false, false> | null = null;
function sql() {
  if (!sqlClient) sqlClient = neon(process.env.DATABASE_URL!);
  return sqlClient;
}

/**
 * CREATE TABLE IF NOT EXISTS can still fail when two processes (e.g. build
 * workers) create the same table at the same moment. The table exists
 * either way, so that error is safe to ignore.
 */
async function createTable(statement: string) {
  try {
    await sql().query(statement);
  } catch (err) {
    const code = (err as { code?: string }).code;
    if (code !== "23505" && code !== "42P07") throw err;
  }
}

let schemaReady: Promise<void> | null = null;
function ensureSchema() {
  if (!schemaReady) {
    schemaReady = (async () => {
      const q = sql();
      await createTable(`CREATE TABLE IF NOT EXISTS puppies (
        id text PRIMARY KEY,
        name text NOT NULL DEFAULT '',
        sex text NOT NULL DEFAULT 'male',
        color text NOT NULL DEFAULT '',
        age text NOT NULL DEFAULT '',
        price text NOT NULL DEFAULT '',
        status text NOT NULL DEFAULT 'available',
        description text NOT NULL DEFAULT '',
        photos jsonb NOT NULL DEFAULT '[]'::jsonb,
        sort_order integer NOT NULL DEFAULT 0,
        created_at timestamptz NOT NULL DEFAULT now()
      )`);
      await createTable(`CREATE TABLE IF NOT EXISTS parents (
        id text PRIMARY KEY,
        name text NOT NULL DEFAULT '',
        sex text NOT NULL DEFAULT 'male',
        color text NOT NULL DEFAULT '',
        description text NOT NULL DEFAULT '',
        photo text NOT NULL DEFAULT '',
        sort_order integer NOT NULL DEFAULT 0,
        created_at timestamptz NOT NULL DEFAULT now()
      )`);
      await createTable(`CREATE TABLE IF NOT EXISTS reviews (
        id text PRIMARY KEY,
        name text NOT NULL DEFAULT '',
        photo text NOT NULL DEFAULT '',
        text text NOT NULL DEFAULT '',
        rating integer NOT NULL DEFAULT 5,
        sort_order integer NOT NULL DEFAULT 0,
        created_at timestamptz NOT NULL DEFAULT now()
      )`);
      await createTable(`CREATE TABLE IF NOT EXISTS messages (
        id text PRIMARY KEY,
        intent text NOT NULL DEFAULT 'reserve',
        puppy text NOT NULL DEFAULT '',
        name text NOT NULL DEFAULT '',
        email text NOT NULL DEFAULT '',
        phone text NOT NULL DEFAULT '',
        delivery text NOT NULL DEFAULT '',
        message text NOT NULL DEFAULT '',
        created_at timestamptz NOT NULL DEFAULT now()
      )`);
      await createTable(`CREATE TABLE IF NOT EXISTS settings (
        key text PRIMARY KEY,
        value text NOT NULL DEFAULT ''
      )`);
      // Seed once, the first time the database is used.
      const inserted = await q.query(
        `INSERT INTO settings (key, value) VALUES ('_seeded', '1')
         ON CONFLICT (key) DO NOTHING RETURNING key`,
      );
      if (inserted.length > 0) {
        for (const p of seed.parents) await neonSaveParent(p);
        await neonSaveSettings(seed.settings);
      }
    })().catch((err) => {
      schemaReady = null; // retry on the next request
      throw err;
    });
  }
  return schemaReady;
}

type Row = Record<string, unknown>;

const toPuppy = (r: Row): Puppy => ({
  id: String(r.id),
  name: String(r.name),
  sex: r.sex === "female" ? "female" : "male",
  color: String(r.color),
  age: String(r.age),
  price: String(r.price),
  status:
    r.status === "reserved" || r.status === "sold" ? r.status : "available",
  description: String(r.description),
  photos: Array.isArray(r.photos) ? (r.photos as string[]) : [],
  sortOrder: Number(r.sort_order ?? 0),
});

const toParent = (r: Row): Parent => ({
  id: String(r.id),
  name: String(r.name),
  sex: r.sex === "female" ? "female" : "male",
  color: String(r.color),
  description: String(r.description),
  photo: String(r.photo),
  sortOrder: Number(r.sort_order ?? 0),
});

const clampRating = (n: unknown) => Math.min(5, Math.max(1, Math.round(Number(n) || 5)));

const toReview = (r: Row): Review => ({
  id: String(r.id),
  name: String(r.name),
  photo: String(r.photo),
  text: String(r.text),
  rating: clampRating(r.rating),
  sortOrder: Number(r.sort_order ?? 0),
});

async function neonSaveParent(p: Parent) {
  await sql().query(
    `INSERT INTO parents (id, name, sex, color, description, photo, sort_order)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     ON CONFLICT (id) DO UPDATE SET name = $2, sex = $3, color = $4,
       description = $5, photo = $6, sort_order = $7`,
    [p.id, p.name, p.sex, p.color, p.description, p.photo, p.sortOrder],
  );
}

async function neonSaveSettings(s: Settings) {
  for (const [key, value] of Object.entries(s)) {
    await sql().query(
      `INSERT INTO settings (key, value) VALUES ($1, $2)
       ON CONFLICT (key) DO UPDATE SET value = $2`,
      [key, value],
    );
  }
}

const neonStore = {
  async read(): Promise<SiteData> {
    await ensureSchema();
    const q = sql();
    const [puppies, parents, reviews, settings] = await Promise.all([
      q.query(`SELECT * FROM puppies ORDER BY sort_order, created_at DESC`),
      q.query(`SELECT * FROM parents ORDER BY sort_order, created_at`),
      q.query(`SELECT * FROM reviews ORDER BY sort_order, created_at DESC`),
      q.query(`SELECT key, value FROM settings`),
    ]);
    const map = Object.fromEntries(
      (settings as Row[]).map((r) => [String(r.key), String(r.value)]),
    );
    return {
      puppies: (puppies as Row[]).map(toPuppy),
      parents: (parents as Row[]).map(toParent),
      reviews: (reviews as Row[]).map(toReview),
      settings: { phone: map.phone ?? "", location: map.location ?? "" },
    };
  },
  async savePuppy(p: Puppy) {
    await ensureSchema();
    await sql().query(
      `INSERT INTO puppies (id, name, sex, color, age, price, status, description, photos, sort_order)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9::jsonb, $10)
       ON CONFLICT (id) DO UPDATE SET name = $2, sex = $3, color = $4, age = $5,
         price = $6, status = $7, description = $8, photos = $9::jsonb, sort_order = $10`,
      [
        p.id, p.name, p.sex, p.color, p.age, p.price, p.status,
        p.description, JSON.stringify(p.photos), p.sortOrder,
      ],
    );
  },
  async deletePuppy(id: string) {
    await ensureSchema();
    await sql().query(`DELETE FROM puppies WHERE id = $1`, [id]);
  },
  async saveParent(p: Parent) {
    await ensureSchema();
    await neonSaveParent(p);
  },
  async deleteParent(id: string) {
    await ensureSchema();
    await sql().query(`DELETE FROM parents WHERE id = $1`, [id]);
  },
  async saveReview(r: Review) {
    await ensureSchema();
    await sql().query(
      `INSERT INTO reviews (id, name, photo, text, rating, sort_order)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (id) DO UPDATE SET name = $2, photo = $3, text = $4,
         rating = $5, sort_order = $6`,
      [r.id, r.name, r.photo, r.text, clampRating(r.rating), r.sortOrder],
    );
  },
  async deleteReview(id: string) {
    await ensureSchema();
    await sql().query(`DELETE FROM reviews WHERE id = $1`, [id]);
  },
  async saveSettings(s: Settings) {
    await ensureSchema();
    await neonSaveSettings(s);
  },
  async addMessage(m: Message) {
    await ensureSchema();
    await sql().query(
      `INSERT INTO messages (id, intent, puppy, name, email, phone, delivery, message, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
      [m.id, m.intent, m.puppy, m.name, m.email, m.phone, m.delivery, m.message, m.createdAt],
    );
  },
  async listMessages(): Promise<Message[]> {
    await ensureSchema();
    const rows = (await sql().query(
      `SELECT * FROM messages ORDER BY created_at DESC LIMIT 200`,
    )) as Row[];
    return rows.map((r) => ({
      id: String(r.id),
      intent: r.intent === "buy" ? "buy" : "reserve",
      puppy: String(r.puppy ?? ""),
      name: String(r.name),
      email: String(r.email),
      phone: String(r.phone),
      delivery: String(r.delivery ?? ""),
      message: String(r.message),
      createdAt: new Date(r.created_at as string).toISOString(),
    }));
  },
  async deleteMessage(id: string) {
    await ensureSchema();
    await sql().query(`DELETE FROM messages WHERE id = $1`, [id]);
  },
};

// ---------------------------------------------------- Local JSON file ---

const dataFile = path.join(process.cwd(), ".data", "db.json");

type FileData = SiteData & { messages?: Message[] };

async function fileRead(): Promise<FileData> {
  try {
    return JSON.parse(await fs.readFile(dataFile, "utf8")) as FileData;
  } catch {
    return structuredClone(seed);
  }
}

async function fileWrite(data: FileData) {
  if (!canWrite) {
    throw new Error("No database connected. Set DATABASE_URL to save changes.");
  }
  await fs.mkdir(path.dirname(dataFile), { recursive: true });
  await fs.writeFile(dataFile, JSON.stringify(data, null, 2));
}

function upsert<T extends { id: string }>(list: T[], item: T) {
  const i = list.findIndex((x) => x.id === item.id);
  if (i === -1) list.push(item);
  else list[i] = item;
}

const fileStore = {
  async read(): Promise<SiteData> {
    const { puppies, parents, reviews, settings } = await fileRead();
    return { puppies, parents, reviews: reviews ?? [], settings };
  },
  async savePuppy(p: Puppy) {
    const d = await fileRead();
    upsert(d.puppies, p);
    await fileWrite(d);
  },
  async deletePuppy(id: string) {
    const d = await fileRead();
    d.puppies = d.puppies.filter((x) => x.id !== id);
    await fileWrite(d);
  },
  async saveParent(p: Parent) {
    const d = await fileRead();
    upsert(d.parents, p);
    await fileWrite(d);
  },
  async deleteParent(id: string) {
    const d = await fileRead();
    d.parents = d.parents.filter((x) => x.id !== id);
    await fileWrite(d);
  },
  async saveReview(r: Review) {
    const d = await fileRead();
    d.reviews = d.reviews ?? [];
    upsert(d.reviews, r);
    await fileWrite(d);
  },
  async deleteReview(id: string) {
    const d = await fileRead();
    d.reviews = (d.reviews ?? []).filter((x) => x.id !== id);
    await fileWrite(d);
  },
  async saveSettings(s: Settings) {
    const d = await fileRead();
    d.settings = s;
    await fileWrite(d);
  },
  async addMessage(m: Message) {
    const d = await fileRead();
    d.messages = [m, ...(d.messages ?? [])].slice(0, 200);
    await fileWrite(d);
  },
  async listMessages(): Promise<Message[]> {
    return (await fileRead()).messages ?? [];
  },
  async deleteMessage(id: string) {
    const d = await fileRead();
    d.messages = (d.messages ?? []).filter((m) => m.id !== id);
    await fileWrite(d);
  },
};

export const store = hasDatabase ? neonStore : fileStore;
