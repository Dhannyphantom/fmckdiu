/**
 * Storage adapter.
 *  - MONGODB_URI set  -> MongoDB (native driver, string _ids)
 *  - otherwise        -> in-memory store persisted to .data/db.json (local/demo use only)
 * Both expose the same tiny API so the rest of the app never cares which is active.
 */
import { MongoClient, type Collection } from "mongodb";
import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Doc = { _id: string; createdAt: string; updatedAt: string; [k: string]: any };
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Filter = Record<string, any>;
type Opts = { sort?: Record<string, 1 | -1>; limit?: number; skip?: number };

type G = typeof globalThis & {
  __diuMem?: Record<string, Doc[]>;
  __diuMongo?: Promise<MongoClient>;
  __diuReady?: Promise<void>;
  __diuTimer?: NodeJS.Timeout;
};
const g = globalThis as G;

export const usingMongo = () => !!process.env.MONGODB_URI;
const FILE = path.join(process.cwd(), ".data", "db.json");

function mongoCol(name: string): Promise<Collection<Doc>> {
  g.__diuMongo ??= new MongoClient(process.env.MONGODB_URI!).connect();
  return g.__diuMongo.then((c) => c.db(process.env.MONGODB_DB_NAME || "fmck_diu").collection<Doc>(name));
}

function persist() {
  if (usingMongo()) return;
  clearTimeout(g.__diuTimer);
  g.__diuTimer = setTimeout(() => {
    try {
      fs.mkdirSync(path.dirname(FILE), { recursive: true });
      fs.writeFileSync(FILE, JSON.stringify(g.__diuMem));
    } catch {
      /* read-only filesystem: memory only */
    }
  }, 150);
}

function get(doc: Doc, key: string) {
  return key.split(".").reduce<unknown>((o, k) => (o == null ? undefined : (o as Filter)[k]), doc);
}
function match(doc: Doc, f: Filter): boolean {
  return Object.entries(f).every(([k, cond]) => {
    if (k === "$or") return (cond as Filter[]).some((c) => match(doc, c));
    const v = get(doc, k);
    if (cond && typeof cond === "object" && !Array.isArray(cond) && !(cond instanceof Date)) {
      return Object.entries(cond).every(([op, x]) => {
        switch (op) {
          case "$in": return (x as unknown[]).some((i) => (Array.isArray(v) ? v.includes(i) : v === i));
          case "$nin": return !(x as unknown[]).includes(v);
          case "$ne": return v !== x;
          case "$gte": return (v as string) >= (x as string);
          case "$lte": return (v as string) <= (x as string);
          case "$gt": return (v as string) > (x as string);
          case "$lt": return (v as string) < (x as string);
          case "$exists": return (v !== undefined) === x;
          default: return false;
        }
      });
    }
    return Array.isArray(v) ? v.includes(cond) : v === cond;
  });
}
function sortDocs(docs: Doc[], sort?: Record<string, 1 | -1>) {
  if (!sort) return docs;
  const [[k, dir]] = Object.entries(sort);
  return [...docs].sort((a, b) => {
    const x = get(a, k) as string | number, y = get(b, k) as string | number;
    return (x > y ? 1 : x < y ? -1 : 0) * dir;
  });
}

async function ready() {
  g.__diuReady ??= (async () => {
    const { buildSeed } = await import("./seed");
    if (usingMongo()) {
      const users = await mongoCol("users");
      if ((await users.countDocuments({})) === 0) {
        const seed = buildSeed();
        for (const [name, docs] of Object.entries(seed)) {
          if (docs.length) await (await mongoCol(name)).insertMany(docs);
        }
      }
      return;
    }
    if (!g.__diuMem) {
      try {
        g.__diuMem = JSON.parse(fs.readFileSync(FILE, "utf8"));
      } catch {
        g.__diuMem = buildSeed();
        persist();
      }
    }
  })();
  return g.__diuReady;
}

const now = () => new Date().toISOString();
const mem = (c: string) => (g.__diuMem![c] ??= []);

export const db = {
  async find(c: string, filter: Filter = {}, o: Opts = {}): Promise<Doc[]> {
    await ready();
    if (usingMongo()) {
      let cur = (await mongoCol(c)).find(filter);
      if (o.sort) cur = cur.sort(o.sort);
      if (o.skip) cur = cur.skip(o.skip);
      if (o.limit) cur = cur.limit(o.limit);
      return cur.toArray();
    }
    let r = sortDocs(mem(c).filter((d) => match(d, filter)), o.sort);
    if (o.skip) r = r.slice(o.skip);
    if (o.limit) r = r.slice(0, o.limit);
    return structuredClone(r);
  },
  async findOne(c: string, filter: Filter): Promise<Doc | null> {
    return (await db.find(c, filter, { limit: 1 }))[0] ?? null;
  },
  async get(c: string, id: string) {
    return db.findOne(c, { _id: id });
  },
  async count(c: string, filter: Filter = {}) {
    await ready();
    if (usingMongo()) return (await mongoCol(c)).countDocuments(filter);
    return mem(c).filter((d) => match(d, filter)).length;
  },
  async insert(c: string, data: Filter, id?: string): Promise<Doc> {
    await ready();
    const doc = { ...data, _id: id ?? randomUUID(), createdAt: now(), updatedAt: now() } as Doc;
    if (usingMongo()) await (await mongoCol(c)).insertOne(doc);
    else { mem(c).push(doc); persist(); }
    return structuredClone(doc);
  },
  async update(c: string, id: string, patch: Filter): Promise<Doc | null> {
    await ready();
    const set: Filter = { ...patch, updatedAt: now() };
    delete set._id;
    if (usingMongo()) {
      const col = await mongoCol(c);
      await col.updateOne({ _id: id }, { $set: set });
      return col.findOne({ _id: id });
    }
    const d = mem(c).find((x) => x._id === id);
    if (!d) return null;
    Object.assign(d, set);
    persist();
    return structuredClone(d);
  },
  async remove(c: string, id: string) {
    await ready();
    if (usingMongo()) { await (await mongoCol(c)).deleteOne({ _id: id }); return; }
    g.__diuMem![c] = mem(c).filter((d) => d._id !== id);
    persist();
  },
  /** atomic-enough counter for enquiry references */
  async nextSeq(key: string): Promise<number> {
    await ready();
    if (usingMongo()) {
      const col = await mongoCol("counters");
      const r = await col.findOneAndUpdate({ _id: key }, { $inc: { n: 1 }, $setOnInsert: { createdAt: now() } }, { upsert: true, returnDocument: "after" });
      return (r?.n as number) ?? 1;
    }
    let d: Doc | undefined = mem("counters").find((x) => x._id === key);
    if (!d) { d = { _id: key, n: 0, createdAt: now(), updatedAt: now() }; mem("counters").push(d); }
    d.n += 1;
    persist();
    return d.n;
  },
};
