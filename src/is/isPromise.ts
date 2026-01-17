import { isFunction } from "./isFunction";
import { isObject } from "./isObject";

/**
 * 检查给定值是否为Promise对象
 * 判断一个值是否是Promise或Promise-like对象（具有then和catch方法）
 * 这是一个类型守卫函数，用于在TypeScript中缩小变量类型范围到Promise<T>
 * 
 * @template T - Promise的解析值类型，默认为any
 * @param {unknown} val - 需要检查的任意值
 * @returns {val is Promise<T>} 如果是Promise对象则返回true，否则返回false
 *          TypeScript类型谓词，当返回true时，val的类型被缩小为Promise<T>
 * 
 * @example
 * // 检查原生Promise
 * isPromise(new Promise(resolve => resolve(42))) // true
 * isPromise(Promise.resolve('hello')) // true
 * isPromise(Promise.reject(new Error('error'))) // true
 * 
 * @example
 * // 检查Promise-like对象（thenable）
 * isPromise({ then: () => {}, catch: () => {} }) // true
 * isPromise({ then: () => {} }) // false（缺少catch方法）
 * 
 * @example
 * // 非Promise对象
 * isPromise({}) // false
 * isPromise(() => {}) // false（函数但不是Promise）
 * isPromise(42) // false
 * isPromise('string') // false
 * 
 * @example
 * // 类型守卫用法
 * const value: unknown = fetch('/api/data')
 * if (isPromise<Response>(value)) {
 *   value.then(response => response.json()) // 在这个块内，TypeScript知道value是Promise<Response>
 * }
 * 
 * @see isObject - 假设存在的辅助函数，用于检查值是否为对象
 * @see isFunction - 前面定义的函数，用于检查值是否为函数
 */
export const isPromise = <T = any>(val: unknown): val is Promise<T> => {
  return (
    // Promise必须是对象或函数（Promise构造函数是函数，Promise实例是对象）
    (isObject(val) || isFunction(val)) &&
    // 必须具有then方法且为函数
    isFunction((val as any).then) &&
    // 必须具有catch方法且为函数
    isFunction((val as any).catch)
  );
};