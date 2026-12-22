import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { HIDE_TITLE_CLASS, buildStyleState } from "../src/apply.ts";
import { DEFAULT_SETTINGS } from "../src/settings.ts";

describe("buildStyleState", () => {
  it("默认设置输出三列、正方形裁切、隐藏标题", () => {
    const state = buildStyleState(DEFAULT_SETTINGS);
    assert.equal(state.vars["--gallery-callout-columns"], "3");
    assert.equal(state.vars["--gallery-callout-gap"], "6px");
    assert.equal(state.vars["--gallery-callout-radius"], "6px");
    assert.equal(state.vars["--gallery-callout-aspect"], "1 / 1");
    assert.equal(state.vars["--gallery-callout-fit"], "cover");
    assert.deepEqual(state.classes, [HIDE_TITLE_CLASS]);
  });

  it("关闭正方形裁切与隐藏标题", () => {
    const state = buildStyleState({
      ...DEFAULT_SETTINGS,
      columns: 4,
      gap: 0,
      square: false,
      hideTitle: false,
    });
    assert.equal(state.vars["--gallery-callout-columns"], "4");
    assert.equal(state.vars["--gallery-callout-gap"], "0px");
    assert.equal(state.vars["--gallery-callout-aspect"], "auto");
    assert.equal(state.vars["--gallery-callout-fit"], "contain");
    assert.deepEqual(state.classes, []);
  });
});
