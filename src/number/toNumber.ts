import { isString } from "../is/isString";

/**
 * 安全地将值转换为数字，转换失败时返回原值
 * 尝试将输入值转换为数字类型，如果转换结果为NaN，则返回原始值
 * 常用于处理可能为数字字符串或混合类型的配置参数
 * 
 * @param {any} val - 需要转换的值，可以是字符串、数字或其他类型
 * @returns {any} 转换后的数字或原始值（如果转换失败）
 * 
 * @example
 * // 转换数字字符串
 * toNumber('123') // 返回: 123
 * toNumber('3.14') // 返回: 3.14
 * 
 * @example
 * // 转换数字
 * toNumber(456) // 返回: 456
 * 
 * @example
 * // 转换失败的情况
 * toNumber('abc') // 返回: 'abc' (无法转换为数字，返回原字符串)
 * toNumber([1,2]) // 返回: [1,2] (无法转换为数字，返回原数组)
 * toNumber({}) // 返回: {} (无法转换为数字，返回原对象)
 * 
 * @see isString - 假设存在的辅助函数，用于检查值是否为字符串
 */
export const toNumber = (val: any): any => {
  // 如果值是字符串，使用Number构造函数尝试转换为数字
  // 否则直接使用Number构造函数转换（非字符串类型也会尝试转换）
  const n = isString(val) ? Number(val) : Number.NaN;
  
  // 检查转换结果是否为NaN（非数字）
  // 如果不是NaN，说明转换成功，返回转换后的数字
  // 如果是NaN，说明转换失败，返回原始值
  return Number.isNaN(n) ? val : n;
};