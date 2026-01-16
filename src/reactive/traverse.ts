import { isObject } from "../is/isObject";

/**
 * 递归遍历对象或数组，访问每个属性/元素
 * 
 * 该函数主要用于响应式系统中，当启用深度观察(`deep: true`)时，
 * 遍历对象的所有嵌套属性以建立依赖关系。实际的依赖追踪是通过遍历过程中
 * 触发的代理`get`处理器完成的。
 * 
 * 注意：此函数主要用于建立响应式依赖，而不是简单地遍历对象。
 * 在遍历过程中，访问每个属性会触发响应式系统的getter，从而收集依赖。
 * 
 * @param {any} value - 需要遍历的值，可以是对象、数组、Map、Set等
 * @param {Set<any>} [seen=new Set()] - 用于避免循环引用的Set集合
 *                                   每次调用默认创建新的Set，确保遍历独立
 * 
 * @returns {any} 返回传入的value，便于链式调用
 * 
 * @example
 * // 基本对象遍历
 * const obj = { a: 1, b: { c: 2, d: [3, 4] } };
 * traverse(obj);
 * // 遍历过程中会触发obj.a、obj.b、obj.b.c、obj.b.d[0]、obj.b.d[1]的getter
 * 
 * @example
 * // 数组遍历
 * const arr = [1, { x: 2 }, [3, 4]];
 * traverse(arr);
 * // 遍历过程中会触发数组长度和每个元素的getter
 * 
 * @example
 * // Map/Set遍历
 * const map = new Map([['key1', 'value1'], ['key2', { nested: 'value' }]]);
 * traverse(map);
 * // 遍历过程中会触发map.size和每个键值对的getter
 * 
 * @example
 * // 循环引用处理
 * const obj = { name: 'test' };
 * obj.self = obj; // 循环引用
 * traverse(obj); // 正常处理，不会无限递归
 */
export function traverse(value: any, seen: Set<any> = new Set()): any {
    // ========== 终止条件检查 ==========
    // 如果不是对象或已遍历过（循环引用检测），则直接返回
    if (!isObject(value) || seen.has(value)) {
        return value;
    }
    
    // 将当前值加入已访问集合，避免后续递归中重复遍历
    seen.add(value);

    // ========== 数组遍历逻辑 ==========
    if (Array.isArray(value)) {
        // 访问数组长度属性，建立对length的依赖
        // 这样当数组长度变化（如push/pop）时能触发更新
        value.length; // 触发length的getter，建立依赖
        
        // 递归遍历数组的每个元素
        for (let i = 0; i < value.length; i++) {
            traverse(value[i], seen);
        }
    }
    // ========== Map/Set遍历逻辑 ==========
    else if (value instanceof Set || value instanceof Map) {
        // 对于响应式Map/Set，访问size属性建立依赖
        // 这样当添加/删除元素时能触发更新
        (value as any).size; // 触发size的getter，建立依赖
        
        // 获取原始对象（如果是响应式代理）以避免触发迭代器追踪
        // 响应式系统通常会给代理对象添加__v_raw属性指向原始对象
        const rawValue = (value as any).__v_raw || value;
        
        // 遍历Map/Set的内容
        for (const v of rawValue) {
            if (Array.isArray(v)) { 
                // Map的迭代器返回的是[key, value]数组
                // 递归遍历key和value
                traverse(v[0], seen); // 遍历key
                traverse(v[1], seen); // 遍历value
            } else { 
                // Set的迭代器返回的是value
                traverse(v, seen); // 遍历Set的值
            }
        }
        
        // Map/Set没有普通对象的key-value结构，不需要后续的对象遍历逻辑
        return value;
    }
    // ========== 普通对象遍历逻辑 ==========
    else {
        // 访问对象的键数量，建立对属性增删的依赖
        // 这样当添加/删除属性时能触发更新
        Object.keys(value as any).length; // 触发keys相关的getter，建立依赖
        
        // 遍历对象的所有可枚举属性（不包括原型链上的属性）
        for (const key in value) {
            // 递归遍历每个属性的值
            traverse((value as any)[key], seen);
        }
    }
    
    return value;
}
