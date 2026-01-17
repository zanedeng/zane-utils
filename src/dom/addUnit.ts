import { isNumber } from "../is/isNumber";
import { isString } from "../is/isString";
import { isStringNumber } from "../is/isStringNumber";

/**
 * 为数值添加 CSS 单位，确保样式值的正确格式
 * 
 * 此函数用于将数值或可转换为数值的字符串转换为带单位的 CSS 值。
 * 如果输入已经是带单位的字符串，则直接返回；如果是数字或可解析为数字的字符串，
 * 则添加指定的默认单位（默认是 'px'）。
 * 
 * 注意：此函数主要用于处理 CSS 样式值，确保传递给样式属性的值具有正确的单位。
 * 对于已经是字符串且包含单位的值，函数会原样返回，避免重复添加单位。
 * 
 * @category CSS
 * @since 1.0.0
 * 
 * @example
 * // 为数字添加默认单位（px）
 * addUnit(42); // "42px"
 * addUnit(100); // "100px"
 * 
 * @example
 * // 为数字字符串添加单位
 * addUnit("42"); // "42px"
 * addUnit("3.14"); // "3.14px"
 * 
 * @example
 * // 已有单位的字符串保持不变
 * addUnit("100%"); // "100%"
 * addUnit("2rem"); // "2rem"
 * addUnit("calc(100% - 20px)"); // "calc(100% - 20px)"
 * 
 * @example
 * // 使用自定义默认单位
 * addUnit(42, 'rem'); // "42rem"
 * addUnit("50", '%'); // "50%"
 * 
 * @example
 * // 处理空值
 * addUnit(null); // ""
 * addUnit(undefined); // ""
 * addUnit(''); // ""
 * 
 * @param {number | string} [value] - 需要添加单位的数值或字符串
 * @param {string} [defaultUnit='px'] - 默认单位，当值是数字时使用
 * @returns {string} 带单位的 CSS 值，或者空字符串
 * 
 * @see isNumber - 检查是否为数字的函数
 * @see isString - 检查是否为字符串的函数
 * @see isStringNumber - 检查是否为数字字符串的函数
 * @see hackCss - 处理 CSS 前缀兼容性的函数
 */
export function addUnit(value?: number | string, defaultUnit = 'px') {
  // 1. 处理空值：如果值为空（null、undefined、空字符串等），返回空字符串
  if (!value) return '';
  
  // 2. 如果值是数字或可转换为数字的字符串，添加默认单位
  if (isNumber(value) || isStringNumber(value)) {
    return `${value}${defaultUnit}`;
  }
  // 3. 如果值是字符串（且不是数字字符串），直接返回
  else if (isString(value)) {
    return value;
  }
  
  // 理论上不会执行到这里，因为 TypeScript 类型检查会确保 value 是 number | string | undefined
}