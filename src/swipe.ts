/** 放大预览里左右滑动切换的判定逻辑（纯函数，便于测试）。 */

/**
 * 根据横向位移决定是否切换到相邻图片。
 * 左滑（deltaX < 0）看下一张，右滑看上一张；未超过阈值或已到边界返回 null。
 */
export function resolveSwipeTarget(
  index: number,
  total: number,
  deltaX: number,
  threshold: number,
): number | null {
  if (total <= 1) return null;
  if (Math.abs(deltaX) < threshold) return null;
  const step = deltaX < 0 ? 1 : -1;
  const target = index + step;
  if (target < 0 || target >= total) return null;
  return target;
}

/** 拖动时的位移：有相邻图片时跟手，到边界时加阻尼。 */
export function dampedSwipeOffset(
  index: number,
  total: number,
  deltaX: number,
): number {
  const canMove = deltaX < 0 ? index < total - 1 : index > 0;
  return canMove ? deltaX : deltaX * 0.3;
}
