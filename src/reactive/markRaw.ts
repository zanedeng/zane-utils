import { REACTIVE_FLAG_RAW } from "./constants";

/**
 * 标记一个对象，使其永远不会被转换为响应式代理
 * 
 * @description 类似于Vue的`markRaw`函数，当你需要在响应式树中存储非响应式的
 * 不透明对象（如DOM节点、复杂的类实例、第三方库对象）而又不希望它们被响应式系统包装时，
 * 这个函数非常有用。被标记的对象将被响应式系统跳过，保持其原始状态。
 * 
 * @template T - 对象的类型约束，必须为object类型
 * @param obj - 需要被标记为原始（非响应式）的对象
 * @returns 返回被标记后的原对象
 * 
 * @remarks
 * 使用场景：
 * 1. 在响应式对象中存储DOM元素
 * 2. 在响应式对象中存储第三方库实例
 * 3. 提高性能，避免对大型复杂对象进行不必要的响应式转换
 * 4. 确保某些特殊对象（如Vue组件实例）不被意外代理
 * 
 * @example
 * // 在响应式对象中存储非响应式的DOM元素
 * const state = reactive({
 *   element: markRaw(document.getElementById('my-element'))
 * });
 * 
 * @example
 * // 在响应式对象中存储第三方库实例
 * const state = reactive({
 *   chartInstance: markRaw(new ThirdPartyChart())
 * });
 */
export function markRaw<T extends object>(obj: T): T {
  // 确保obj是对象类型（非null且typeof结果为'object'或'function'）
  if (obj && typeof obj === 'object') {
    // 将SKIP标志定义为不可枚举、不可写、不可配置的属性
    // 这样它不会干扰正常的迭代，也不会被意外删除或修改
    Object.defineProperty(obj, REACTIVE_FLAG_RAW, {
      value: true,        // 属性值为true，表示这是一个原始对象
      enumerable: false,  // 不可枚举，不会在for...in或Object.keys中出现
      configurable: false, // 不可配置，不能被删除或修改属性描述符
      writable: false,    // 不可写，不能被重新赋值
    });
  }
  return obj;
}