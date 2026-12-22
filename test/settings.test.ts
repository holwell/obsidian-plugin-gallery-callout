import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  DEFAULT_SETTINGS,
  MAX_WIDTH,
  MIN_WIDTH,
  normalizeSettings,
} from "../src/settings.ts";

describe("normalizeSettings", () => {
  it("空值返回默认设置", () => {
    assert.deepEqual(normalizeSettings(undefined), DEFAULT_SETTINGS);
    assert.deepEqual(normalizeSettings(null), DEFAULT_SETTINGS);
    assert.deepEqual(normalizeSettings([]), DEFAULT_SETTINGS);
  });

  it("读取合法字段", () => {
    const out = normalizeSettings({
      width: 400,
      columns: 4,
      gap: 10,
      radius: 8,
      square: false,
      hideTitle: false,
    });
    assert.deepEqual(out, {
      width: 400,
      columns: 4,
      gap: 10,
      radius: 8,
      square: false,
      hideTitle: false,
    });
  });

  it("边长、列数与像素值夹在合法区间", () => {
    assert.equal(normalizeSettings({ width: 0 }).width, MIN_WIDTH);
    assert.equal(normalizeSettings({ width: 9999 }).width, MAX_WIDTH);
    assert.equal(normalizeSettings({ width: 310.6 }).width, 311);
    assert.equal(normalizeSettings({ columns: 0 }).columns, 1);
    assert.equal(normalizeSettings({ columns: 99 }).columns, 6);
    assert.equal(normalizeSettings({ columns: 3.6 }).columns, 4);
    assert.equal(normalizeSettings({ gap: -5 }).gap, 0);
    assert.equal(normalizeSettings({ gap: 100 }).gap, 24);
    assert.equal(normalizeSettings({ radius: -1 }).radius, 0);
    assert.equal(normalizeSettings({ radius: 99 }).radius, 24);
  });

  it("忽略非法类型", () => {
    const out = normalizeSettings({
      width: "310",
      columns: "3",
      gap: Number.NaN,
      square: "yes",
      hideTitle: 1,
    });
    assert.deepEqual(out, DEFAULT_SETTINGS);
  });
});
