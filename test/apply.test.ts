import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { HIDE_TITLE_CLASS, buildStyleState } from "../src/apply.ts";
import { DEFAULT_SETTINGS } from "../src/settings.ts";

describe("buildStyleState", () => {
  it("默认设置输出：边长 50%、间距 5、圆角 5、正方形裁切、隐藏标题", () => {
    const state = buildStyleState(DEFAULT_SETTINGS);
    assert.equal(state.vars["--gallery-callout-width"], "50%");
    assert.equal(state.vars["--gallery-callout-width-cqw"], "50cqw");
    assert.equal(state.vars["--gallery-callout-columns"], "3");
    assert.equal(state.vars["--gallery-callout-gap"], "5px");
    assert.equal(state.vars["--gallery-callout-radius"], "5px");
    assert.equal(state.vars["--gallery-callout-aspect"], "1 / 1");
    assert.equal(state.vars["--gallery-callout-fit"], "cover");
    assert.equal(state.vars["--gallery-callout-img-height"], "100%");
    assert.deepEqual(state.classes, [HIDE_TITLE_CLASS]);
  });

  it("关闭正方形裁切与隐藏标题", () => {
    const state = buildStyleState({
      ...DEFAULT_SETTINGS,
      widthPercent: 60,
      columns: 4,
      gap: 0,
      square: false,
      hideTitle: false,
    });
    assert.equal(state.vars["--gallery-callout-width"], "60%");
    assert.equal(state.vars["--gallery-callout-width-cqw"], "60cqw");
    assert.equal(state.vars["--gallery-callout-columns"], "4");
    assert.equal(state.vars["--gallery-callout-gap"], "0px");
    assert.equal(state.vars["--gallery-callout-aspect"], "auto");
    assert.equal(state.vars["--gallery-callout-fit"], "contain");
    assert.equal(state.vars["--gallery-callout-img-height"], "auto");
    assert.deepEqual(state.classes, []);
  });
});
