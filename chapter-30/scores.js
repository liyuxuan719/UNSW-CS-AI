"use strict";

const assert = require("node:assert/strict");

function summarize(scores) {
    if (!Array.isArray(scores)) {
        return { ok: false, reason: "Expected an array" };
    }
    if (scores.length === 0) {
        return { ok: false, reason: "No scores" };
    }
    if (scores.length > 300) {
        return { ok: false, reason: "Too many scores" };
    }

    let passed = 0;
    let min = 100;
    let max = 0;
    for (const score of scores) {
        if (!Number.isInteger(score) || score < 0 || score > 100) {
            return { ok: false, reason: "Invalid score" };
        }
        if (score >= 50) {
            passed++;
        }
        min = Math.min(min, score);
        max = Math.max(max, score);
    }
    return { ok: true, passed, min, max };
}

const input = [51, 49, 50];
const result = summarize(input);
assert.deepEqual(result, { ok: true, passed: 2, min: 49, max: 51 });
assert.deepEqual(input, [51, 49, 50]);
assert.deepEqual(summarize([0]), { ok: true, passed: 0, min: 0, max: 0 });
assert.deepEqual(summarize([100]), { ok: true, passed: 1, min: 100, max: 100 });
assert.deepEqual(summarize([50, 50]), { ok: true, passed: 2, min: 50, max: 50 });
assert.deepEqual(summarize([]), { ok: false, reason: "No scores" });
assert.deepEqual(summarize(null), { ok: false, reason: "Expected an array" });
assert.deepEqual(summarize(["50"]), { ok: false, reason: "Invalid score" });
assert.deepEqual(summarize([98, 101]), { ok: false, reason: "Invalid score" });
assert.deepEqual(summarize([-1]), { ok: false, reason: "Invalid score" });
assert.deepEqual(summarize(Array(300).fill(49)),
    { ok: true, passed: 0, min: 49, max: 49 });
assert.deepEqual(summarize(Array(301).fill(49)),
    { ok: false, reason: "Too many scores" });

console.log("12 checks passed");
console.log("Passed:", result.passed);
console.log("Min:", result.min);
console.log("Max:", result.max);
