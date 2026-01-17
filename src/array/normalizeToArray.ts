/**
 * 将值规范化为数组
 * 
 * @description 将输入值规范化为数组。如果输入值已经是数组，则返回一个新数组（浅拷贝）；
 * 如果输入值不是数组，则将其包装在一个新数组中返回。
 * 
 * @template T - 值的类型
 * @param value - 要规范化的值，可以是单个值或数组
 * @returns 规范化为数组的结果
 * 
 * @remarks
 * 实现原理：
 * 1. 使用空数组的concat方法：`([] as T[]).concat(value)`
 * 2. 当value是数组时，concat会将其展开一层，返回一个新数组（浅拷贝）
 * 3. 当value不是数组时，concat会将其作为单个元素添加到新数组中
 * 
 * @example
 * // 非数组值被包装为数组
 * normalizeToArray(1); // [1]
 * normalizeToArray('hello'); // ['hello']
 * normalizeToArray({ a: 1 }); // [{ a: 1 }]
 * 
 * @example
 * // 数组值被浅拷贝
 * const arr = [1, 2, 3];
 * const result = normalizeToArray(arr);
 * console.log(result); // [1, 2, 3]
 * console.log(result === arr); // false（返回的是新数组）
 * 
 * @example
 * // 嵌套数组会被展开一层
 * normalizeToArray([[1, 2], [3, 4]]); // [[1, 2], [3, 4]]（只展开一层）
 * 
 * @note
 * 注意：
 * 1. 对于数组输入，返回的是新数组（浅拷贝），不会修改原数组
 * 2. 对于嵌套数组，concat方法只会展开一层
 * 3. 对于null或undefined，concat会将它们作为值添加到数组中
 * 
 * @see {@link https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/concat Array.concat()}
 */
export function normalizeToArray<T>(value: T | T[]): T[] {
  // 使用空数组的concat方法实现规范化：
  // 1. 创建空数组并指定类型为T[]
  // 2. 调用concat方法，该方法会根据value类型自动处理：
  //    - 如果value是数组，将数组元素展开一层添加到新数组
  //    - 如果value不是数组，将value作为单个元素添加到新数组
  // 3. 返回新数组，确保总是返回数组类型
  return ([] as T[]).concat(value);
}