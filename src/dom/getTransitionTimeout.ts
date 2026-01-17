import { toMs } from "./toMs";

/**
 * 计算CSS过渡动画的总超时时间
 * 通过合并延迟时间和持续时间数组，计算所有过渡属性中最长的结束时间点
 * 用于确定动画何时完全结束，便于在JavaScript中同步执行后续操作
 * 
 * @param {string[]} delays - CSS过渡延迟时间数组（如["0s", "0.1s"]）
 * @param {string[]} durations - CSS过渡持续时间数组（如["0.3s", "0.5s"]）
 * @returns {number} 最大总超时时间（毫秒），表示所有过渡效果完成所需的最长时间
 * 
 * @example
 * // 基本用法
 * getTransitionTimeout(['0s', '0.1s'], ['0.3s', '0.5s'])
 * // 返回: Math.max(0+300, 100+500) = 600ms
 * 
 * @example
 * // 延迟数组较短时会被循环使用
 * getTransitionTimeout(['0s'], ['0.3s', '0.5s'])
 * // 延迟数组被扩展为['0s', '0s']，然后返回Math.max(0+300, 0+500)=500ms
 * 
 * @see toMs - 假设存在的辅助函数，用于将CSS时间字符串转换为毫秒数
 */
export function getTransitionTimeout(delays: string[], durations: string[]): number {
  // 确保延迟时间数组长度不小于持续时间数组长度
  // 如果延迟数组较短，则循环重复延迟值直到长度匹配
  // 这是CSS过渡属性的标准行为：当延迟或持续时间数组长度不匹配时，会重复数组值
  while (delays.length < durations.length) {
    delays = delays.concat(delays);
  }

  // 计算每个过渡属性的总时间（延迟 + 持续时间），然后取最大值
  // 使用map遍历持续时间数组，对于每个持续时间d，加上对应索引的延迟时间
  // toMs函数将CSS时间字符串（如"0.5s"或"500ms"）转换为毫秒数值
  return Math.max(...durations.map((d, i) => toMs(d) + toMs(delays[i])));
}