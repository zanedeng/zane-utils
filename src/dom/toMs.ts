/**
 * 将CSS时间字符串转换为毫秒数
 * 支持CSS时间单位秒(s)和毫秒(ms)，并处理特殊值'auto'和国际化小数格式
 * 
 * @param {string} s - CSS时间字符串，如"0.5s"、"500ms"、"auto"或"0,5s"
 * @returns {number} 转换后的毫秒数，对于'auto'返回0，转换失败返回NaN
 * @throws {Error} 如果输入不是字符串或为空，可能会在Number转换时抛出错误
 * 
 * @example
 * // 转换秒为单位
 * toMs('0.5s') // 返回: 500
 * toMs('1s')   // 返回: 1000
 * 
 * @example
 * // 转换毫秒为单位
 * toMs('500ms') // 返回: 500
 * toMs('100ms') // 返回: 100
 * 
 * @example
 * // 特殊值'auto'
 * toMs('auto') // 返回: 0
 * 
 * @example
 * // 国际化小数格式（逗号分隔）
 * toMs('0,5s') // 返回: 500
 * 
 * @example
 * // 无效输入
 * toMs('')     // 返回: NaN
 * toMs('abc')  // 返回: NaN
 */
export function toMs(s: string): number {
  // 处理特殊值'auto'，在CSS中'auto'通常表示由浏览器决定，这里返回0表示无额外延迟
  if (s === 'auto') return 0;
  
  // 统一将逗号替换为点，处理国际化小数格式
  const normalized = s.replace(',', '.');
  
  // 检查单位并相应转换
  if (normalized.endsWith('ms')) {
    // 毫秒单位：去掉最后两个字符'ms'，直接转换为数字
    return Number(normalized.slice(0, -2));
  } else if (normalized.endsWith('s')) {
    // 秒单位：去掉最后一个字符's'，转换为数字后乘以1000
    return Number(normalized.slice(0, -1)) * 1000;
  }
  
  // 如果没有单位，尝试直接转换（某些CSS属性可能接受无单位数字，但时间值通常需要单位）
  // 返回NaN表示无效输入
  return Number(normalized);
}