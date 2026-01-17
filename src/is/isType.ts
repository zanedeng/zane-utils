/**
 * 精确检测值是否为指定类型，支持单类型或多类型检测
 * 
 * 此函数使用 Object.prototype.toString 方法来获取值的内部类型字符串，
 * 并与给定的类型名称进行精确匹配。这是 JavaScript 中最可靠的类型检测方法之一。
 * 
 * 相比前一个版本，这个实现提供了更精确的类型匹配：
 * 1. 精确匹配 `[object ${type}]` 格式，避免部分匹配导致的误判
 * 2. 支持检测多个类型（传入类型数组），检查值是否属于其中任何一个类型
 * 
 * @category Type
 * @since 1.1.0
 * 
 * @example
 * // 检测单个类型
 * isType([], 'Array'); // true
 * isType({}, 'Array'); // false
 * isType(new Date(), 'Date'); // true
 * 
 * @example
 * // 检测多个可能的类型
 * isType([], ['Array', 'Object']); // true (匹配 Array)
 * isType({}, ['Array', 'Object']); // true (匹配 Object)
 * isType('hello', ['Array', 'Object']); // false
 * 
 * @example
 * // 精确匹配避免误判
 * // 旧版本中 isType(new ArrayBuffer(8), 'Array') 会返回 true（因为包含 'Array'）
 * // 新版本中 isType(new ArrayBuffer(8), 'Array') 返回 false
 * isType(new ArrayBuffer(8), 'Array'); // false
 * isType(new ArrayBuffer(8), 'ArrayBuffer'); // true
 * 
 * @param {any} value - 需要检测的值
 * @param {string | string[]} type - 要检测的类型名称或类型名称数组
 * @returns {boolean} 如果值符合指定类型（或类型数组中的任一类型）则返回 true，否则返回 false
 * 
 * @see Object.prototype.toString - 内部类型检测方法
 * @see isArray - 数组类型检测函数
 * @see isDate - 日期类型检测函数
 * @see isRegExp - 正则表达式检测函数
 * @see https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/toString
 */
export function isType(value: any, type: string | string[]): boolean {
  // 使用 Object.prototype.toString.call 获取值的内部类型字符串
  // 格式为 '[object Type]'，如 '[object Array]'、'[object Date]' 等
  const str = Object.prototype.toString.call(value);
  
  // 如果 type 是数组，检查值是否匹配数组中的任一类型
  if (Array.isArray(type)) {
    // 使用 some 方法，一旦找到匹配的类型就返回 true
    return type.some(t => str === `[object ${t}]`);
  }
  
  // 如果 type 是单个字符串，进行精确匹配
  return str === `[object ${type}]`;
}
