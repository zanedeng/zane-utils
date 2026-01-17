/**
 * 检查给定值是否为函数类型
 * 这是一个类型守卫函数，用于在TypeScript中缩小变量类型范围
 * 
 * @param {unknown} val - 需要检查的任意值
 * @returns {val is Function} 如果是函数则返回true，否则返回false
 *          TypeScript类型谓词，当返回true时，val的类型被缩小为Function
 * 
 * @example
 * // 基础类型检查
 * isFunction(() => {}) // true
 * isFunction(function() {}) // true
 * isFunction(async () => {}) // true
 * 
 * @example
 * // 非函数类型
 * isFunction(123) // false
 * isFunction('string') // false
 * isFunction({}) // false
 * isFunction([]) // false
 * isFunction(null) // false
 * isFunction(undefined) // false
 * 
 * @example
 * // 类型守卫用法
 * const value: unknown = () => console.log('hello')
 * if (isFunction(value)) {
 *   value() // 在这个块内，TypeScript知道value是Function类型
 * }
 */
export const isFunction = (val: unknown): val is Function =>
  typeof val === 'function';