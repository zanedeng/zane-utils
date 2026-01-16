/**
 * 代理对象缓存
 * 用于代理对象缓存的全局 WeakMap，主要用于响应式系统或代理模式的实现中，确保对同一原始对象重复代理时返回相同的代理实例。
 */
export const wrapperCache = new WeakMap<object, object>();