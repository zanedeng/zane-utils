/**
 * 将单个值转换为数组
 * 
 * @description 将输入的第一个值转换为数组。如果输入值已经是数组，则直接返回该数组；
 * 否则将输入值包装在数组中返回。如果没有提供参数，则返回空数组。
 * 注意：此函数只处理第一个参数，忽略其他参数，与Lodash的castArray函数（处理所有参数）不同。
 * 
 * @param args - 要转换的值（支持多个参数但只处理第一个）
 * @returns 转换后的数组
 * 
 * @example
 * // 无参数时返回空数组
 * arrayify(); // []
 * 
 * @example
 * // 非数组值被包装为数组
 * arrayify(1); // [1]
 * arrayify('hello'); // ['hello']
 * arrayify({ a: 1 }); // [{ a: 1 }]
 * 
 * @example
 * // 数组值直接返回
 * const arr = [1, 2, 3];
 * arrayify(arr); // [1, 2, 3]（返回同一个数组引用）
 * 
 * @example
 * // 多个参数时只处理第一个
 * arrayify(1, 2, 3); // [1]
 */
export function arrayify(...args: any[]) {
  if (!args.length) {
    return [];
  }
  const value = args[0];
  return Array.isArray(value) ? value : [value];
}