import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import matter from "gray-matter";
import { programs } from "../lib/formats.ts";
import { extractDate, namedCity, validDate, shift, schedule, timeline, updateExtras } from "../lib/plan.ts";

test("follow-up advice keeps existing tasks and changing formats resets them", () => {
  const task = { task: "Book an interpreter", owner: "Host", offset: -21 };
  const first = updateExtras([], [task], false);
  const extra = { task: "Check microphones", owner: "Speaker", offset: -1 };
  const next = updateExtras(first, [extra, { ...task, offset: -28 }], false);
  assert.deepEqual(
    next.map((t) => t.task),
    [task.task, extra.task],
  );
  assert.equal(next[0].offset, -28);
  assert.deepEqual(updateExtras(next, [], false), next);
  assert.deepEqual(updateExtras(next, [], true), []);
});

test("Eve can read every published resource and agenda without private links", () => {
  const catalog = JSON.parse(readFileSync("agent/lib/catalog.json", "utf8"));
  const index = new Map(catalog.map((entry) => [entry.path, entry]));
  assert.equal(index.size, catalog.length);
  for (const kind of ["skills", "demos", "playbooks", "presentations"]) {
    const dir = "content/" + kind;
    const files = readdirSync(dir)
      .filter((name) => name.endsWith(".md"))
      .map((name) => ({ slug: name.slice(0, -3), ...matter.read(dir + "/" + name) }));
    const hasLive = files.some(({ data }) => !data.sample && !data.draft);
    for (const { slug, data, content } of files) {
      const entry = index.get("/" + kind + "/" + slug);
      if (data.draft || (hasLive && data.sample)) {
        assert.equal(entry, undefined);
        continue;
      }
      assert.equal(entry.content, content);
      assert.equal(entry.sample, data.sample);
      if (kind === "skills") assert.deepEqual(entry.install, data.install);
      if (kind === "playbooks") {
        const options = index.get("/formats/" + slug);
        assert.deepEqual(
          options.agendas.map((a) => a.agenda),
          (programs[slug] ?? []).map((a) => a[2]),
        );
        assert.ok(options.demos.every((path) => index.has(path)));
      }
    }
  }
  const cities = JSON.parse(readFileSync("content/people/cities.json", "utf8"));
  for (const city of cities) {
    const guide = index.get("/people/" + city.slug);
    if (city.sample && cities.some((c) => !c.sample)) assert.equal(guide, undefined);
    else assert.equal(guide.partner, city.partner);
  }
  for (const entry of catalog) {
    for (const field of ["slidesUrl", "directoryUrl", "partnersUrl"]) assert.ok(!(field in entry));
  }
});

test("short prompts recognize complete city names, including multi-word names", () => {
  const cities = ["Denver", "London", "York", "New York"];
  assert.equal(namedCity("meetup denver 50 people", cities), "Denver");
  assert.equal(namedCity("Workshop in New York, 30 attendees", cities), "New York");
  assert.equal(namedCity("Londonderry meetup", cities), undefined);
});

test("chat accepts calendar dates and conversational timing without requiring a date", () => {
  const today = "2026-12-14";
  for (const message of ["in six weeks", "six weeks from now", "Jan 25th", "01/25/2027", "2027-01-25"]) {
    assert.equal(extractDate(message, today), "2027-01-25");
  }
  assert.equal(extractDate("next Friday", today), "2026-12-18");
  assert.equal(extractDate("next Monday", today), "2026-12-21");
  assert.equal(extractDate("No date yet", today), "");
  assert.equal(extractDate("Is 3 weeks enough notice?", today), "");
  assert.equal(extractDate("02/30/2027", today), "");
});

test("workback dates stay on local calendar days across months, years and clock changes", () => {
  assert.equal(shift("2027-01-05", -7), "2026-12-29");
  assert.equal(shift("2027-03-14", 1), "2027-03-15");
  assert.equal(shift("2028-03-01", -1), "2028-02-29");
  assert.equal(validDate("2027-02-29"), false);
  assert.equal(validDate("2028-02-29"), true);
  assert.equal(validDate(""), false);
});

for (const name of readdirSync("content/playbooks").filter((file) => file.endsWith(".md"))) {
  const { data, content } = matter(readFileSync("content/playbooks/" + name, "utf8"));
  if (data.draft) continue;
  test(name + " produces assigned, ordered tasks through follow-up", () => {
    const tasks = timeline(content);
    assert.ok(tasks.length > 0);
    const plan = schedule({ tasks });
    assert.ok(plan.every((t) => t.owner && t.task && Number.isInteger(t.offset)));
    assert.ok(plan.every((t, i) => !i || plan[i - 1].offset <= t.offset));
    assert.ok(plan.some((t) => t.offset === 0));
    assert.ok(plan.at(-1).offset > 0);
    if (name === "dev-night.md") {
      assert.equal(tasks.find((t) => t.task.startsWith("Order food"))?.offset, -2);
      assert.equal(tasks.find((t) => t.task.startsWith("Event report"))?.offset, 14);
      assert.ok(tasks.some((t) => t.offset === -56 && t.task.includes("new city only")));
    }
  });
}

test("the shipped JessicAI model keeps the named facial expressions after compression", () => {
  const glb = readFileSync("public/roadshow/jessicai.glb");
  const json = JSON.parse(glb.subarray(20, 20 + glb.readUInt32LE(12)).toString());
  const expressions = new Set();
  for (const mesh of json.meshes) {
    for (const [index, name] of (mesh.extras?.targetNames ?? []).entries()) {
      assert.ok(mesh.primitives.every((p) => Number.isInteger(p.targets[index].POSITION)));
      expressions.add(name);
    }
  }
  assert.ok(expressions.has("Smile") && expressions.has("Blink"));
});
