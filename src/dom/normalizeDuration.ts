import { isObject } from "../is/isObject";
import { toNumber } from "../number/toNumber";

/**
 * 规范化过渡动画的持续时间配置
 * 将多种格式的持续时间配置统一转换为[进入时间, 离开时间]的元组格式
 * 用于处理Vue过渡组件或自定义动画中可能的时间配置形式
 * 
 * @param {null | number | { enter: number; leave: number }} duration - 持续时间配置
 * @returns {[number, number] | null} 规范化后的持续时间元组，或null表示无持续时间
 * 
 * @example
 * // 返回null
 * normalizeDuration(null)
 * 
 * @example
 * // 返回[300, 300] - 进入和离开使用相同时间
 * normalizeDuration(300)
 * 
 * @example
 * // 返回[300, 500] - 进入和离开使用不同时间
 * normalizeDuration({ enter: 300, leave: 500 })
 * 
 * @see isObject - 假设存在的辅助函数，用于检查值是否为对象
 * @see toNumber - 假设存在的辅助函数，用于将值转换为数字
 */
export function normalizeDuration(
  duration: null | number | { enter: number; leave: number },
): [number, number] | null {
  // 情况1：传入null，表示没有持续时间（可能是禁用动画）
  if (duration === null) {
    return null;
  } 
  // 情况2：传入对象，分别指定进入和离开的持续时间
  else if (isObject(duration)) {
    // 从对象中提取enter和leave属性并转换为数字
    // 注意：这里假设duration对象有enter和leave属性
    return [toNumber(duration.enter), toNumber(duration.leave)];
  } 
  // 情况3：传入数字或可转换为数字的值，进入和离开使用相同时间
  else {
    // 将传入的值转换为数字
    const n = toNumber(duration);
    // 返回相同的进入和离开时间
    return [n, n];
  }
}