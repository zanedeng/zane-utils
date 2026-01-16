/**
 * 深度克隆一个值，支持多种数据类型和循环引用
 * 
 * 该函数可以克隆包括基本类型、对象、数组、Date、Map、Set等在内的各种数据类型，
 * 并正确处理循环引用和Symbol属性。
 * 
 * @template T - 输入值的类型
 * @param {T} value - 需要克隆的值
 * @param {WeakMap<any, any>} [seen=new WeakMap()] - 内部使用的WeakMap，用于检测和解决循环引用
 *                                                每次调用默认创建新的WeakMap，确保克隆操作独立
 *                                                也可传入共享的WeakMap用于批量操作
 * 
 * @returns {T} 返回value的深度克隆副本
 * 
 * @throws {Error} 如果遇到不支持的数据类型（理论上不会，因为已覆盖所有情况）
 * 
 * @example
 * // 基本类型克隆（直接返回）
 * deepClone(42); // 42
 * deepClone('hello'); // 'hello'
 * 
 * @example
 * // 对象克隆
 * const obj = { a: 1, b: { c: 2 } };
 * const cloned = deepClone(obj);
 * console.log(cloned); // { a: 1, b: { c: 2 } }
 * console.log(cloned === obj); // false
 * console.log(cloned.b === obj.b); // false
 * 
 * @example
 * // 循环引用对象克隆
 * const obj = { name: 'A' };
 * obj.self = obj;
 * const cloned = deepClone(obj);
 * console.log(cloned.self === cloned); // true
 * console.log(cloned === obj); // false
 * 
 * @example
 * // 内置对象克隆
 * const map = new Map([['key', 'value']]);
 * const clonedMap = deepClone(map);
 * console.log(clonedMap.get('key')); // 'value'
 * console.log(clonedMap === map); // false
 * 
 * @example
 * // Date对象克隆
 * const date = new Date('2023-01-01');
 * const clonedDate = deepClone(date);
 * console.log(clonedDate.getTime() === date.getTime()); // true
 * console.log(clonedDate === date); // false
 * 
 * @example
 * // Symbol属性克隆
 * const sym = Symbol('id');
 * const obj = { [sym]: 123, name: 'test' };
 * const cloned = deepClone(obj);
 * console.log(cloned[sym]); // 123
 */
export function deepClone<T>(value: T, seen = new WeakMap()): T {
    // ========== 基础类型处理 ==========
    // 基本类型、null、函数等直接返回（无需克隆）
    // 注意：函数会被直接返回，因为通常我们不需要克隆函数
    if (value === null || typeof value !== 'object') {
        return value;
    }
    
    // ========== Date对象处理 ==========
    // Date对象需要特殊处理，创建新的Date实例并复制时间戳
    if (value instanceof Date) {
        return new Date(value.getTime()) as any;
    }
    
    // ========== 循环引用检测 ==========
    // 如果已经克隆过这个对象，直接返回之前克隆的副本
    // 这保证了循环引用不会导致无限递归，同时保持克隆后的引用关系
    if (seen.has(value)) {
        return seen.get(value);
    }

    // ========== 数组处理 ==========
    if (Array.isArray(value)) {
        // 先创建空数组并存入seen，再递归克隆元素
        // 顺序很重要：先存引用，再递归，这样遇到循环引用时能找到对应克隆
        const newArray: any[] = [];
        seen.set(value, newArray); // 在递归前存储引用
        
        // 遍历原数组，递归克隆每个元素
        for (let i = 0; i < value.length; i++) {
            newArray[i] = deepClone(value[i], seen);
        }
        return newArray as any;
    }

    // ========== Map对象处理 ==========
    if (value instanceof Map) {
        // 创建新的Map实例
        const newMap = new Map();
        seen.set(value, newMap); // 在递归前存储引用
        
        // 遍历原Map，递归克隆键和值
        // 注意：Map的键也可以是对象，所以键也需要克隆
        value.forEach((val, key) => {
            newMap.set(deepClone(key, seen), deepClone(val, seen));
        });
        return newMap as any;
    }

    // ========== Set对象处理 ==========
    if (value instanceof Set) {
        // 创建新的Set实例
        const newSet = new Set();
        seen.set(value, newSet); // 在递归前存储引用
        
        // 遍历原Set，递归克隆每个元素
        value.forEach(val => {
            newSet.add(deepClone(val, seen));
        });
        return newSet as any;
    }

    // ========== 普通对象处理 ==========
    // 获取原对象的原型，创建具有相同原型的新对象
    const newObject = Object.create(Object.getPrototypeOf(value));
    seen.set(value, newObject); // 在递归前存储引用

    // 克隆所有可枚举的自有属性（字符串键）
    for (const key in value) {
        if (Object.prototype.hasOwnProperty.call(value, key)) {
            newObject[key] = deepClone((value as any)[key], seen);
        }
    }
    
    // ========== Symbol属性处理 ==========
    // 克隆所有可枚举的Symbol属性
    const symbolKeys = Object.getOwnPropertySymbols(value);
    for (const symbolKey of symbolKeys) {
        const descriptor = Object.getOwnPropertyDescriptor(value, symbolKey);
        // 只克隆可枚举的Symbol属性
        if (descriptor && Object.prototype.propertyIsEnumerable.call(value, symbolKey)) {
            newObject[symbolKey] = deepClone((value as any)[symbolKey], seen);
        }
    }

    return newObject;
}