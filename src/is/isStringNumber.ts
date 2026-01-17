import { isString } from "./isString";

/**
 * 检查一个值是否为可以转换为数字的字符串
 * 
 * 此函数用于检测给定的值是否是一个非空字符串，并且该字符串可以安全地转换为有效的数字。
 * 它首先检查值是否为字符串类型，然后排除空字符串和纯空白字符串，最后尝试将其转换为数字，
 * 并检查转换结果是否为有效的数字（不是 NaN）。
 * 
 * 注意：此函数使用 `Number(value)` 进行转换，会接受科学计数法（如 "1e3"）、十六进制（如 "0xff"）
 * 等格式，但也会将 `Infinity` 和 `-Infinity` 视为有效数字。如果需要更严格的数字格式检测，
 * 请考虑使用正则表达式或其他方法。
 * 
 * @category Type
 * @since 1.0.0
 * 
 * @example
 * // 检测数字字符串
 * isStringNumber('123');      // true
 * isStringNumber('3.14');     // true
 * isStringNumber('-42');      // true
 * isStringNumber('1e3');      // true
 * isStringNumber('0xFF');     // true（十六进制）
 * 
 * @example
 * // 检测非数字字符串
 * isStringNumber('');         // false（空字符串）
 * isStringNumber('   ');      // false（空白字符串）
 * isStringNumber('abc');      // false
 * isStringNumber('123abc');   // false
 * isStringNumber(null);       // false（不是字符串）
 * isStringNumber(undefined);  // false（不是字符串）
 * 
 * @param {unknown} value - 需要检测的值
 * @returns {value is string} 如果是可以转换为数字的字符串则返回 true，否则返回 false
 * 
 * @see isNumber - 检测是否为数字类型
 * @see isString - 检测是否为字符串类型
 * @see Number.isNaN - 检测是否为 NaN
 * @see https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number
 */
export const isStringNumber = (value: unknown): value is string => {
  // 1. 首先检查值是否为字符串类型
  // 如果不是字符串，直接返回 false，避免后续操作出错
  if (!isString(value)) return false;

  // 2. 排除空字符串和纯空白字符串
  // 空白字符串在转换为数字时会返回 0，但通常我们不认为这是有效的数字字符串
  if (value.trim().length === 0) return false;

  // 3. 尝试使用 Number 构造函数将字符串转换为数字
  // Number 构造函数会尝试解析字符串，如果无法解析则返回 NaN
  const num = Number(value);

  // 4. 检查转换结果是否为有效数字（不是 NaN）
  // 使用 Number.isNaN 而不是全局的 isNaN，因为 Number.isNaN 不会进行类型转换
  return !Number.isNaN(num);
};