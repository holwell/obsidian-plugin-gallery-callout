import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { dampedSwipeOffset, resolveSwipeTarget } from "../src/swipe.ts";

describe("放大预览的左右滑动切换", () => {
  it("左滑看下一张，右滑看上一张", () => {
    assert.equal(resolveSwipeTarget(1, 5, -80, 60), 2);
    assert.equal(resolveSwipeTarget(1, 5, 80, 60), 0);
  });

  it("位移不足阈值不切换", () => {
    assert.equal(resolveSwipeTarget(1, 5, -30, 60), null);
    assert.equal(resolveSwipeTarget(1, 5, 30, 60), null);
  });

  it("边界不切换", () => {
    assert.equal(resolveSwipeTarget(0, 5, 80, 60), null);
    assert.equal(resolveSwipeTarget(4, 5, -80, 60), null);
  });

  it("单图不切换", () => {
    assert.equal(resolveSwipeTarget(0, 1, -200, 60), null);
  });

  it("有相邻图时跟手，到边界时加阻尼", () => {
    assert.equal(dampedSwipeOffset(1, 5, -80), -80);
    assert.equal(dampedSwipeOffset(0, 5, 80), 24);
    assert.equal(dampedSwipeOffset(4, 5, -80), -24);
  });
});
