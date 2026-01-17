import { toObjectString } from "../internal/toObjectString";

/**
 * 检测值是否为字符串类型，包括原始字符串和 String 对象
 * 
 * 此函数使用 Object.prototype.toString 方法进行精确的类型检测，可以准确区分原始字符串、
 * String 对象和其他类型。与 typeof 操作符不同，它能正确检测 String 包装对象。
 * 
 * 注意：此函数检测的是所有字符串表示，包括原始字符串字面量和通过 String 构造函数创建的对象。
 * 
 * @category Type
 * @since 1.0.0
 * 
 * @example
 * // 检测原始字符串
 * isString('hello');          // true
 * isString('');               // true
 * isString('123');            // true
 * 
 * @example
 * // 检测 String 对象
 * isString(new String('world')); // true
 * isString(String('test'));      // true
 * 
 * @example
 * // 检测非字符串值
 * isString(123);             // false
 * isString(null);            // false
 * isString(undefined);       // false
 * isString({});              // false
 * isString([]);              // false
 * 
 * @param {unknown} input - 需要检测的值
 * @returns {input is string} 如果值是字符串类型（包括 String 对象）返回 true，否则返回 false
 * 
 * @see toObjectString - 获取类型字符串的基础函数
 * @see isNumber - 数字类型检测函数
 * @see isBoolean - 布尔类型检测函数
 * @see https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String
 * @see https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/toString
 */
export const isString = (input: unknown): input is string =>
  // 使用 Object.prototype.toString 方法获取值的内部类型字符串
  // 与 '[object String]' 比较，可以同时检测原始字符串和 String 对象
  toObjectString(input) === '[object String]';