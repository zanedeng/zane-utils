import { parseStyleString } from "./parseStyleString";

/**
 * 规范化样式数据
 * 将字符串格式的CSS样式或对象格式的样式规范化为统一的对象格式
 * 主要用于处理内联样式的多种输入形式，确保输出为标准的样式对象
 * 
 * @param {Record<string, any> | string} style - 需要规范化的样式数据，可以是样式对象或CSS字符串
 * @returns {Record<string, any>} 规范化的样式对象，如果输入无效则返回空对象
 * 
 * @example
 * // 对象输入 - 直接返回浅拷贝
 * normalizeStyle({ color: 'red', fontSize: '14px' })
 * // 返回: { color: 'red', fontSize: '14px' }
 * 
 * @example
 * // 字符串输入 - 解析为对象
 * normalizeStyle('color: red; font-size: 14px;')
 * // 返回: { color: 'red', 'font-size': '14px' }
 * 
 * @example
 * // 无效输入 - 返回空对象
 * normalizeStyle(null)
 * normalizeStyle(undefined)
 * // 返回: {}
 */
export function normalizeStyle(
  style: Record<string, any> | string,
): Record<string, any> {
  // 情况1：输入已经是对象
  // 判断是否为对象且不为null（typeof null === 'object' 是JavaScript的特性）
  if (typeof style === 'object' && style !== null) {
    // 使用扩展运算符进行浅拷贝，避免直接返回原对象导致意外的副作用
    return { ...style };
  }

  // 情况2：输入是字符串
  // 将CSS字符串解析为对象格式，例如："color: red; font-size: 14px;" => { color: 'red', 'font-size': '14px' }
  if (typeof style === 'string') {
    // 假设存在parseStyleString函数，它负责解析CSS字符串
    return parseStyleString(style);
  }

  // 情况3：其他无效输入（如null、undefined、数字等）
  // 返回空对象作为安全的默认值
  return {};
}