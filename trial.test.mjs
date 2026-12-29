import assert from "node:assert/strict";
import test from "node:test";
import { convertCircle } from "./radar-circle.mjs";
import { classify } from "./boundary.mjs";
import circle from "./circle.json" with { type: "json" };

test("convert longitude first and drop provider metadata", () => {
  assert.deepEqual(convertCircle({ ...circle, metadata: { private: true } }), {
    name: "Depot trial", center: { latitude: 51.4779, longitude: -0.0015 }, radius: 80
  });
});
test("reject unsupported shapes, malformed coordinates and oversized fences", () => {
  for (const patch of [{type:"polygon"}, {type:"isochrone"}, {geometryRadius:100001},
    {geometryCenter:{ type:"Point", coordinates:[0, 95] }}, {geometryRadius: null}]) {
    assert.throws(() => convertCircle({ ...circle, ...patch }));
  }
});
test("the far edge may touch from inside, the near edge must clear from outside", () => {
  assert.equal(classify(67, 5, 80), "inside");
  assert.equal(classify(67, 20, 80), "inconclusive");
  assert.equal(classify(75, 5, 80), "inside");
  assert.equal(classify(85, 5, 80), "inconclusive");
  assert.equal(classify(86, 5, 80), "outside");
  assert.throws(() => classify(25, -1, 80));
});
