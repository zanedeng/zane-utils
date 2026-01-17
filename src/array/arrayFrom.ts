/**
 * 将类数组对象转换为真正的数组
 * 
 * @description 使用Array.prototype.slice方法将类数组对象（Array-like objects）
 * 转换为真正的数组。适用于处理具有length属性和索引元素的对象，如arguments、NodeList等。
 * 
 * @template T - 数组元素的类型
 * @param value - 要转换的类数组对象，必须具有length属性和索引元素
 * @returns 转换后的新数组
 * 
 * @remarks
 * 转换原理：
 * 1. 利用Array.prototype.slice.call()方法将类数组对象转换为数组
 * 2. 这种方法适用于任何具有length属性和数字索引的对象
 * 3. 返回的是新数组，不会修改原始对象
 * 
 * @example
 * // 转换arguments对象
 * function exampleFunction() {
 *   const argsArray = arrayFrom(arguments);
 *   console.log(argsArray); // 真正的数组
 * }
 * 
 * @example
 * // 转换NodeList
 * const nodeList = document.querySelectorAll('div');
 * const divArray = arrayFrom(nodeList);
 * console.log(divArray); // 包含所有div元素的数组
 */
export function arrayFrom<T = any>(value: ArrayLike<T>): T[] {
  // 使用Array.prototype.slice.call()方法将类数组对象转换为真正的数组
  // 这种方法兼容性好，支持大多数类数组对象
  return Array.prototype.slice.call(value);
}