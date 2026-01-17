/**
 * 获取值的精确类型字符串表示
 * 
 * 此函数使用Object.prototype.toString.call方法来获取任意JavaScript值的内部类型字符串。
 * 与typeof操作符相比，它能提供更精确的类型信息，尤其对于包装对象和内置对象。
 * 
 * 这是实现精确类型检测的基础函数，被isNumber、isString等类型守卫函数所使用。
 * 
 * @category Type
 * @since 1.0.0
 * 
 * @example
 * // 基本类型
 * toObjectString(42);                // '[object Number]'
 * toObjectString('hello');           // '[object String]'
 * toObjectString(true);              // '[object Boolean]'
 * 
 * @example
 * // 对象类型
 * toObjectString([]);                // '[object Array]'
 * toObjectString({});                // '[object Object]'
 * toObjectString(new Date());        // '[object Date]'
 * toObjectString(/regex/);           // '[object RegExp]'
 * 
 * @example
 * // 特殊值
 * toObjectString(null);              // '[object Null]'
 * toObjectString(undefined);         // '[object Undefined]'
 * 
 * @param {unknown} value - 需要获取类型字符串的值
 * @returns {string} 值的内部类型字符串，格式为'[object Type]'
 * 
 * @see {@link https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/toString|Object.prototype.toString}
 * @see isNumber
 * @see isString
 * @see isBoolean
 */
export const toObjectString = (value: unknown): string =>
  // 使用Object.prototype.toString.call方法获取值的内部类型字符串
  // 这是JavaScript中获取值精确类型的最可靠方法
  Object.prototype.toString.call(value);