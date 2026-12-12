import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import vm from "node:vm";
import { readFileSync } from "node:fs";

const require = createRequire(import.meta.url);
const D = require("../lib.js");

const close = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${a} should be ${b}`);

test("a polynomial is read the way a student writes it", () => {
  assert.deepEqual(D.parsePoly("3x^2-2x+5"), [5, -2, 3]);
  assert.deepEqual(D.parsePoly("x"), [0, 1]);
  assert.deepEqual(D.parsePoly("-x^3"), [0, 0, 0, -1]);
  assert.deepEqual(D.parsePoly("2"), [2]);
  assert.deepEqual(D.parsePoly(" 0.5 x^2 + x "), [0, 1, 0.5]);
  assert.deepEqual(D.parsePoly("x^2-2x+1"), [1, -2, 1]);
  assert.equal(D.polyToString([5, -2, 3]), "3x^2 - 2x + 5");
  assert.equal(D.polyToString([0, 1]), "x");
  assert.equal(D.polyToString([0]), "0");
});

test("the derivative and the second derivative", () => {
  const f = D.parsePoly("3x^2-2x+5");
  assert.deepEqual(D.derivative(f), [-2, 6]);
  assert.deepEqual(D.secondDerivative(f), [6]);
  assert.deepEqual(D.derivative(D.parsePoly("7")), [0]);
  assert.deepEqual(D.derivative(D.parsePoly("x^3-3x")), [-3, 0, 3]);
});

test("the value of the function at a point", () => {
  const f = D.parsePoly("x^3-3x");
  close(D.evaluate(f, 2), 2);
  close(D.evaluate(f, -1), 2);
  close(D.evaluate(f, 0), 0);
});

test("the tangent at a point", () => {
  const t = D.tangent(D.parsePoly("x^2"), 3);
  close(t.slope, 6);
  close(t.point.y, 9);
  close(t.intercept, -9);
  assert.equal(t.line, "y = 6x - 9");
  const u = D.tangent(D.parsePoly("3x^2-2x+5"), 1);
  close(u.slope, 4);
  close(u.intercept, 2);
  assert.equal(u.line, "y = 4x + 2");
});

test("the stationary points of a quadratic", () => {
  const p = D.stationaryPoints(D.parsePoly("x^2-4x+1"));
  assert.equal(p.length, 1);
  close(p[0].x, 2);
  close(p[0].y, -3);
  assert.equal(p[0].kind, "قيمة صغرى");
  const q = D.stationaryPoints(D.parsePoly("-x^2+4x"));
  close(q[0].x, 2);
  assert.equal(q[0].kind, "قيمة عظمى");
});

test("a cubic with two stationary points, one of each kind", () => {
  const p = D.stationaryPoints(D.parsePoly("x^3-3x"));
  assert.equal(p.length, 2);
  close(p[0].x, -1);
  close(p[0].y, 2);
  assert.equal(p[0].kind, "قيمة عظمى");
  close(p[1].x, 1);
  close(p[1].y, -2);
  assert.equal(p[1].kind, "قيمة صغرى");
  assert.deepEqual(D.stationaryPoints(D.parsePoly("x^3+x")), []);
});

test("the average rate of change against the instantaneous one", () => {
  const f = D.parsePoly("x^2");
  close(D.averageRate(f, 1, 3), 4);
  close(D.evaluate(D.derivative(f), 2), 4);
  close(D.averageRate(f, 2, 2.0001), 4.0001, 1e-6);
});

test("what it refuses", () => {
  assert.throws(() => D.parsePoly(""), /اكتب كثيرة الحدود/);
  assert.throws(() => D.parsePoly("2x/3"), /القسمة/);
  assert.throws(() => D.parsePoly("x^2$"), /رمز مش مفهوم/);
  assert.throws(() => D.parsePoly("2^x"), /مش مكتوب صح|رمز مش مفهوم/);
  assert.throws(() => D.stationaryPoints(D.parsePoly("x^5")), /الدرجة الثالثة أو أقل/);
  assert.throws(() => D.stationaryPoints(D.parsePoly("5")), /ثابتة/);
  assert.throws(() => D.averageRate(D.parsePoly("x"), 2, 2), /نقطتين مختلفتين/);
  assert.throws(() => D.evaluate(D.parsePoly("x"), "abc"), /لازم تكون رقم/);
});

test("the file defines the global for a bare page with no module", () => {
  const code = readFileSync(new URL("../lib.js", import.meta.url), "utf8");
  const box = { Math: Math, String: String, Number: Number, isFinite: isFinite };
  box.globalThis = box;
  vm.createContext(box);
  vm.runInContext(code, box);
  assert.equal(typeof box.DifferentiationToolkit.derivative, "function");
  // the array comes from the other context, so copy it into this one before comparing
  assert.deepEqual(Array.from(box.DifferentiationToolkit.derivative([5, -2, 3])), [-2, 6]);
  assert.equal(box.DifferentiationToolkit.polyToString([5, -2, 3]), "3x^2 - 2x + 5");
});