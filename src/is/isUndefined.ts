/**
 * 检查给定值是否为 undefined
 * 这是一个类型守卫函数，用于在TypeScript中精确判断变量是否为 undefined 类型
 * 
 * @param {any} val - 需要检查的任意值
 * @returns {val is undefined} 如果值为 undefined 则返回 true，否则返回 false
 *          TypeScript类型谓词，当返回 true 时，val 的类型被缩小为 undefined
 * 
 * @example
 * // 检查 undefined
 * isUndefined(undefined) // true
 * 
 * @example
 * // 非 undefined 值
 * isUndefined(null) // false
 * isUndefined(0) // false
 * isUndefined('') // false
 * isUndefined(false) // false
 * isUndefined([]) // false
 * isUndefined({}) // false
 * 
 * @example
 * // 类型守卫用法
 * const value: string | undefined = getValue()
 * if (isUndefined(value)) {
 *   console.log('值是 undefined')
 *   // 在这个块内，TypeScript 知道 value 是 undefined 类型
 * } else {
 *   console.log('值是字符串:', value.toLowerCase()) // 这里 value 被推断为 string
 * }
 * 
 * @note
 * 这个函数使用严格相等（===）检查 undefined，不会将 null 视为 undefined。
 * 在 JavaScript 中，undefined 是一个原始值，表示变量未定义。
 */
export const isUndefined = (val: any): val is undefined => val === undefined;