import { toObjectString } from "../internal/toObjectString";

/**
 * 检查值是否为数字类型，包括原始数字和Number对象
 * 
 * 此函数使用Object.prototype.toString方法进行类型检查，可以准确区分原始数字、Number对象
 * 和其他类型。与typeof不同，它能正确检测Number包装对象。
 * 
 * @category Type
 * @since 1.0.0
 * 
 * @example
 * // 检测原始数字
 * isNumber(42); // true
 * isNumber(3.14); // true
 * isNumber(Infinity); // true
 * isNumber(NaN); // true
 * 
 * @example
 * // 检测Number对象
 * isNumber(new Number(42)); // true
 * isNumber(Number('123')); // true
 * 
 * @example
 * // 检测非数字
 * isNumber('42'); // false
 * isNumber(null); // false
 * isNumber(undefined); // false
 * isNumber({}); // false
 * 
 * @param {unknown} value - 需要检测的值
 * @returns {value is number} 如果值是数字类型（包括Number对象）返回true，否则返回false
 * 
 * @see {@link https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number|Number}
 * @see {@link https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/toString|Object.prototype.toString}
 */
export const isNumber = (value: unknown): value is number =>
  // 使用Object.prototype.toString方法获取值的内部类型字符串
  // 与'[object Number]'比较，可以同时检测原始数字和Number对象
  toObjectString(value) === '[object Number]';