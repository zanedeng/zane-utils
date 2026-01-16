/**
 * 深度比较结果缓存
 * 使用 WeakMap 避免内存泄漏
 * 结构：WeakMap<a, WeakMap<b, result>>
 */
export const deepEqualCache = new WeakMap<any, WeakMap<any, boolean>>();