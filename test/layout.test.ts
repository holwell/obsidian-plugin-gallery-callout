import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  MAX_GALLERY_IMAGES,
  clampGalleryCount,
  columnsForCount,
  hasGalleryOverflow,
} from "../src/layout.ts";

describe("九宫格布局规则（对齐 Handsome 主题）", () => {
  it("按数量推导列数：1 单图、2/4 两列、3 三列、5+ 用默认列数", () => {
    assert.equal(columnsForCount(1, 3), 1);
    assert.equal(columnsForCount(2, 3), 2);
    assert.equal(columnsForCount(3, 3), 3);
    assert.equal(columnsForCount(4, 3), 2);
    assert.equal(columnsForCount(5, 3), 3);
    assert.equal(columnsForCount(9, 3), 3);
  });

  it("5 张及以上沿用设置里的默认列数", () => {
    assert.equal(columnsForCount(6, 4), 4);
    assert.equal(columnsForCount(12, 2), 2);
  });

  it("展示数量夹在 0..9", () => {
    assert.equal(clampGalleryCount(0), 0);
    assert.equal(clampGalleryCount(-3), 0);
    assert.equal(clampGalleryCount(4), 4);
    assert.equal(clampGalleryCount(12), MAX_GALLERY_IMAGES);
    assert.equal(clampGalleryCount(Number.NaN), 0);
  });

  it("超过 9 张标记溢出", () => {
    assert.equal(hasGalleryOverflow(9), false);
    assert.equal(hasGalleryOverflow(10), true);
    assert.equal(hasGalleryOverflow(0), false);
  });
});
