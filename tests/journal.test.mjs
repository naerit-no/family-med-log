import { test } from "node:test";
import assert from "node:assert/strict";
import {
  display,
  initial,
  parseVoice,
  suggestion,
  validPair,
  update,
} from "../app/model.ts";
const clock = new Date(2026, 10, 15, 22, 17, 0);
const people = [...initial.people, { name: "Ada", face: 2, id: "demo" }];
const parse = (input) => parseVoice(input, people, clock);
const dose = {
  id: "1",
  member: "a",
  med: "Example",
  amount: "",
  unit: "",
  time: Date.UTC(2025, 11, 12, 9, 25),
  form: "",
  strength: "",
  note: "",
  by: "",
};
const write = (log, patch = {}, action = "record") =>
  update(log, { action, dose: { ...dose, ...patch }, version: log.version });
test("one word works without guessing a dose or person", () => {
  const p = parse("Paracet");
  assert.equal(p.med, "Paracet");
  assert.equal(p.member, undefined);
  assert.equal(p.amount, "");
  assert.equal(p.unit, "");
});
test("optional amount must be complete when supplied", () => {
  assert.ok(validPair("", ""));
  assert.ok(validPair("2,5", "ml"));
  assert.ok(!validPair("", "ml"));
  assert.ok(!validPair("2", ""));
  assert.ok(!validPair("0", "mg"));
});
test("person and medicine alone", () => {
  const p = parse("Ada Paracet");
  assert.equal(p.member, "demo");
  assert.equal(p.med, "Paracet");
});
test("Turkish speech variant stays uncorrected until confirmed", () => {
  const p = parse("Anne paraset bir tane tablet");
  assert.equal(p.med, "paraset");
  assert.equal(p.amount, "1");
  assert.equal(p.unit, "tablet");
  assert.equal(suggestion(p.med), "Paracet");
  assert.equal(suggestion("parası"), "Paracet");
});
test("original name is retained if the suggestion is declined", () =>
  assert.equal(parse("Ada parası 4 miligram").med, "parası"));
test("Turkish inflection and time", () => {
  const p = parse("Ada’ya saat 10’da Örnek verdim");
  assert.equal(p.med, "Örnek");
  assert.equal(new Date(p.time).getHours(), 10);
});
test("relative time", () =>
  assert.equal(
    parse("Ada yarım saat önce Örnek aldı").time,
    clock.getTime() - 1800000,
  ));
test("English", () => {
  const p = parse("Mom took one tablet Example");
  assert.equal(p.member, "a");
  assert.equal(p.amount, "1");
  assert.equal(p.med, "Example");
});
test("Bokmål", () => {
  const p = parse("Pappa tok 2,5 ml Eksempel");
  assert.equal(p.unit, "ml");
  assert.equal(p.amount, "2,5");
  assert.equal(p.member, "b");
});
test("ambiguous numerical or time phrases are rejected", () => {
  for (const phrase of [
    "Ada örnek iki buçuk ml",
    "Ada yarım saat önce ilaç verdim",
    "Ada sample 3 5 ml",
    "Dad at 25:10 Example",
    "Ada örnek 5",
    "Ada örnek 2 ml 3 mg",
    "Anne 5 ml",
    "ada 2 ml örnek 25 dakika önce saat 9",
  ])
    assert.equal(parse(phrase), null, phrase);
});
test("a dose can be completed later", () => {
  const a = write(initial);
  assert.equal(a.doses[0].amount, "");
  const b = write(a, { amount: "2,5", unit: "ml" }, "edit");
  assert.equal(b.doses.length, 1);
  assert.equal(b.doses[0].unit, "ml");
});
test("same-minute guard is person specific", () => {
  const log = write(initial);
  assert.equal(write(log, { id: "2" }), "duplicate");
  assert.equal(write(log, { id: "2", member: "b" }).doses.length, 2);
});
test("stale writes are rejected", () =>
  assert.equal(
    update(write(initial), { version: 0, action: "delete", id: "1" }),
    "conflict",
  ));
test("profile with history cannot be silently removed", () =>
  assert.equal(
    update(write(initial), { version: 1, action: "remove", id: "a" }),
    "hasHistory",
  ));
test("localized built-ins do not silently rename custom profiles", () => {
  assert.equal(display(people[0], "nb"), "Mamma");
  assert.equal(display(people[2], "nb"), "Ada");
});
