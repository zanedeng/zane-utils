import { deepEqualCache } from "../internal/deepEqualCache";
import { globalSeen } from "../internal/globalSeen";

/**
 * 深度比较两个值是否完全相等
 * 
 * 该函数支持多种数据类型和特殊情况的比较，包括：
 * - 基本类型（字符串、数字、布尔等）
 * - 对象（包括嵌套对象、循环引用对象）
 * - 数组（包括嵌套数组）
 * - Date、Map、Set等内置对象
 * - 循环引用检测
 * - 记忆化缓存优化
 * 
 * @param {any} a - 要比较的第一个值
 * @param {any} b - 要比较的第二个值
 * @param {WeakMap<any, any>} [seen=globalSeen] - 用于检测循环引用的WeakMap实例
 *                                               默认为全局共享的`globalSeen`
 * 
 * @returns {boolean} 如果两个值深度相等则返回true，否则返回false
 * 
 * @example
 * // 基本类型比较
 * deepEqual(42, 42); // true
 * deepEqual('hello', 'hello'); // true
 * 
 * @example
 * // 对象比较
 * deepEqual({ a: 1, b: { c: 2 } }, { a: 1, b: { c: 2 } }); // true
 * 
 * @example
 * // 数组比较
 * deepEqual([1, [2, 3]], [1, [2, 3]]); // true
 * 
 * @example
 * // 循环引用对象比较
 * const objA = { name: 'A' };
 * objA.self = objA;
 * const objB = { name: 'A' };
 * objB.self = objB;
 * deepEqual(objA, objB); // true
 * 
 * @example
 * // 内置对象比较
 * const map1 = new Map([['key', 'value']]);
 * const map2 = new Map([['key', 'value']]);
 * deepEqual(map1, map2); // true
 * 
 * @example
 * // Date对象比较
 * const date1 = new Date('2023-01-01');
 * const date2 = new Date('2023-01-01');
 * deepEqual(date1, date2); // true
 */
export function deepEqual(a: any, b: any, seen: WeakMap<any, any> = globalSeen): boolean {
    // 快速路径1: 相同引用（包括原始值相等和对象引用相等）
    if (a === b) return true;
    
    // 快速路径2: null/undefined 比较
    // 注意：这里使用 == 判断null，因为null == undefined 为 true
    if (a == null || b == null) return a === b;
    
    // 快速路径3: 类型不同直接返回false
    if (typeof a !== typeof b) return false;
    
    // 快速路径4: Date对象比较时间戳
    if (a instanceof Date && b instanceof Date) return a.getTime() === b.getTime();
    
    // 快速路径5: 如果不是对象类型，直接返回false
    // 注意：typeof null === 'object'，但前面已经处理了null的情况
    if (typeof a !== 'object') return false;
    
    // 快速路径6: 一个为数组另一个不为数组，类型不匹配
    if (Array.isArray(a) !== Array.isArray(b)) return false;

    // ========== 循环引用处理 ==========
    // 如果a已经被记录过，检查它之前比较的对象是否是b
    // 这可以防止无限递归，也确保循环引用对象比较正确
    if (seen.has(a)) return seen.get(a) === b;
    
    // 记录a和b的对应关系，用于后续检测循环引用
    seen.set(a, b);

    // ========== 记忆化缓存检查 ==========
    // 检查是否已经计算过这对对象的比较结果
    // 结构：WeakMap<a, WeakMap<b, result>>
    if (deepEqualCache.has(a) && deepEqualCache.get(a)?.has(b)) {
        // 缓存命中，直接返回之前计算的结果
        return deepEqualCache.get(a)!.get(b)!;
    }

    // 如果a没有对应的缓存Map，创建一个
    if (!deepEqualCache.has(a)) {
        deepEqualCache.set(a, new WeakMap());
    }

    // ========== 核心比较逻辑 ==========
    let result: boolean;
    
    // 数组比较
    if (Array.isArray(a)) {
        // 1. 长度必须相等
        // 2. 递归比较每个元素
        result = a.length === b.length && a.every((val, idx) => deepEqual(val, b[idx], seen));
    } 
    // Map对象比较
    else if (a instanceof Map && b instanceof Map) {
        // 1. 大小必须相等
        result = a.size === b.size;
        
        // 2. 如果大小相等，逐个比较键值对
        if (result) {
            // 遍历a的所有键值对，确保b也有相同的键，且对应的值相等
            for (const [key, value] of a) {
                // b没有相同的键 或 值不相等 => 不相等
                if (!b.has(key) || !deepEqual(value, b.get(key), seen)) {
                    result = false;
                    break; // 发现不匹配，提前结束
                }
            }
        }
    } 
    // Set对象比较（不考虑顺序）
    else if (a instanceof Set && b instanceof Set) {
        // 1. 大小必须相等
        result = a.size === b.size;
        
        // 2. 如果大小相等，检查a中的每个值是否都在b中
        if (result) {
            // Set不考虑顺序，只需要检查包含关系
            for (const value of a) {
                if (!b.has(value)) {
                    result = false;
                    break; // 发现不匹配，提前结束
                }
            }
        }
    } 
    // 普通对象比较
    else {
        // 获取对象自身的可枚举属性（不包括原型链上的属性）
        const keysA = Object.keys(a);
        const keysB = Object.keys(b);
        
        // 1. 属性数量必须相等
        // 2. 递归比较每个属性的值
        result = keysA.length === keysB.length && keysA.every(key =>
            // 确保b也有相同的属性（使用hasOwnProperty检查自身属性）
            Object.prototype.hasOwnProperty.call(b, key) && 
            // 递归比较属性值
            deepEqual(a[key], b[key], seen)
        );
    }

    // ========== 缓存计算结果 ==========
    // 将比较结果存入缓存，下次遇到相同的对象对时可以直接返回
    deepEqualCache.get(a)!.set(b, result);
    
    return result;
}