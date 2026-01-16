/**
 * 全局 WeakMap，用于检测循环引用
 * 在深度操作（如克隆、比较）中避免无限递归
 */
export const globalSeen = new WeakMap<any, any>();