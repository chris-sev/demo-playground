import { appendFile, readFile, mkdir } from "node:fs/promises";
import { join } from "node:path";
import { BlobPreconditionFailedError, get, put } from "@vercel/blob";
import { entries, events } from "./roadshow";
import { actions, type Action, type Counts, type Report } from "./usage";

export const pages = new Map(
  [
    ...[
      "/",
      "/playbooks",
      "/demos",
      "/resources",
      "/people",
      "/skills",
      "/presentations",
      "/saved",
      "/learn",
      "/submit",
      "/jessicai",
    ].map((path) => ({ path, title: path, sample: false })),
    ...events().map((i) => ({
      path: "/formats/" + i.slug,
      title: i.title + " event options",
      sample: false,
    })),
    ...entries().map((i) => ({ path: i.href, title: i.title, sample: !!i.sample })),
  ].map((page) => [page.path, page] as const),
);

const dir = join(process.cwd(), ".toolbox");
const endpoint = process.env.UPSTASH_REDIS_REST_URL;
const key = process.env.UPSTASH_REDIS_REST_TOKEN;
const day = (offset = 0) => new Date(Date.now() - offset * 86400000).toISOString().slice(0, 10);
const redisKey = (date: string) => "roadshow:" + (process.env.VERCEL_ENV || "local") + ":" + date;
export function sameOrigin(request: Request) {
  const host = request.headers.get("host");
  const protocol = request.headers.get("x-forwarded-proto") || new URL(request.url).protocol.replace(":", "");
  return (
    !!host &&
    (protocol === "https" || protocol === "http") &&
    request.headers.get("origin") === protocol + "://" + host
  );
}
export function local(request: Request) {
  return (
    !process.env.VERCEL &&
    !endpoint &&
    !key &&
    /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(request.headers.get("host") || "")
  );
}
async function pipeline(commands: (string | number)[][]) {
  if (!endpoint?.startsWith("https://") || !key) throw Error("Missing Redis configuration");
  const res = await fetch(endpoint + "/pipeline", {
    headers: { Authorization: "Bearer " + key, "Content-Type": "application/json" },
    method: "POST",
    cache: "no-store",
    body: JSON.stringify(commands),
    signal: AbortSignal.timeout(4500),
  });
  if (!res.ok) throw Error("Usage store unavailable");
  const replies: { result: unknown; error?: string }[] = await res.json();
  if (replies.length !== commands.length || replies.some((r) => r.error))
    throw Error("Invalid usage response");
  return replies.map((r) => r.result);
}

export async function increment(path: string, action: Action, isLocal: boolean) {
  const date = day();
  const metric = path + "|" + action;
  if (isLocal) {
    await mkdir(dir, { recursive: true });
    return appendFile(join(dir, date + ".log"), metric + "\n");
  }
  const bucket = redisKey(date);
  await pipeline([
    ["HINCRBY", bucket, metric, 1],
    ["EXPIRE", bucket, 86400 * 91],
  ]);
}

export async function report(isLocal: boolean, days: number): Promise<Report> {
  const dates = Array.from({ length: days }, (_, i) => day(i));
  const totals = new Map<string, Counts>();
  function add(metric: string, count: number) {
    const [path, name] = metric.split("|");
    if (!pages.has(path) || !actions.includes(name as Action)) return;
    const action = name as Action;
    const counts = totals.get(path) ?? {};
    counts[action] = (counts[action] ?? 0) + count;
    totals.set(path, counts);
  }
  if (isLocal) {
    for (const date of dates) {
      try {
        const file = await readFile(join(dir, date + ".log"), "utf8");
        for (const line of file.split("\n")) if (line) add(line, 1);
      } catch (e) {
        if ((e as NodeJS.ErrnoException).code !== "ENOENT") throw e;
      }
    }
  } else {
    const replies = await pipeline(dates.map((d) => ["HGETALL", redisKey(d)]));
    for (const reply of replies) {
      if (!Array.isArray(reply)) throw Error("Unexpected usage result");
      for (let i = 0; i < reply.length; i += 2) add(reply[i], Number(reply[i + 1]));
    }
  }
  return {
    source: isLocal ? "Local preview" : "Redis",
    rows: Array.from(pages.values(), (p) => ({ ...p, counts: totals.get(p.path) ?? {} })),
  };
}

// One private counter per UTC day. Conditional writes prevent concurrent turns
// from claiming the same slot. Fail closed if contention persists.
async function reserveBlobTurn(path: string, limit: number) {
  const abortSignal = AbortSignal.timeout(5000);
  for (let attempt = 0; attempt < 4; attempt++) {
    const current = await get(path, { access: "private", useCache: false, abortSignal });
    if (current && current.statusCode !== 200) return false;
    const count = current ? Number(await new Response(current.stream).text()) : 0;
    if (!Number.isSafeInteger(count) || count < 0 || count >= limit) return false;
    try {
      await put(path, String(count + 1), {
        access: "private",
        addRandomSuffix: false,
        allowOverwrite: !!current,
        ifMatch: current?.blob.etag,
        abortSignal,
      });
      return true;
    } catch (error) {
      // A competing first write creates the object before us.
      if (current && !(error instanceof BlobPreconditionFailedError)) throw error;
    }
  }
  return false;
}

// Bound model spend across serverless instances, without identifying visitors.
export async function reserveTurn(request: Request) {
  if (local(request)) return true;
  const limit = Number(process.env.JESSICAI_DAILY_TURNS || 200);
  if (!Number.isSafeInteger(limit) || limit <= 0) return false;
  if (!endpoint && !key && process.env.BLOB_READ_WRITE_TOKEN)
    return reserveBlobTurn(`turns/${process.env.VERCEL_ENV || "local"}/${day()}.txt`, limit);
  const bucket = redisKey(day()) + ":turns";
  const [count] = await pipeline([
    ["INCR", bucket],
    ["EXPIRE", bucket, 172800],
  ]);
  return Number(count) <= limit;
}
