import { isRef } from "./ref";
import { isReactive, toRaw } from "./reactive";

/**
 * 深度转换响应式代理/ref为普通JavaScript数据结构
 * 
 * @description 将响应式对象和ref转换为普通JavaScript值，使其可以安全地通过
 * structured-clone边界传输（如postMessage、Worker通信等）
 * 
 * @template T - 输入值的类型
 * @param input - 需要转换的输入值，可以是响应式对象、ref或普通值
 * @param seen - WeakMap用于记录已经处理过的对象，防止循环引用导致的无限递归
 * @returns 转换后的普通JavaScript数据结构
 * 
 * @example
 * // 转换响应式对象
 * const reactiveObj = reactive({ a: 1, b: { c: 2 } });
 * const plainObj = deepToRaw(reactiveObj);
 * 
 * @example
 * // 转换包含ref的对象
 * const refValue = ref(5);
 * const reactiveObj = reactive({ count: refValue });
 * const plainObj = deepToRaw(reactiveObj); // { count: 5 }
 */
export function deepToRaw<T>(input: T, seen: WeakMap<any, any> = new WeakMap()): T {
  // 基本类型直接返回
  if (input === null || typeof input !== "object") {
    return input;
  }

  // 处理ref：递归转换ref的.value
  if (isRef(input)) {
    return deepToRaw((input as any).value, seen);
  }

  // 检查是否已经处理过此对象，避免循环引用
  if (seen.has(input as any)) {
    return seen.get(input as any);
  }

  // 处理数组
  if (Array.isArray(input)) {
    const result: any[] = [];
    seen.set(input, result); // 先记录到seen中，防止后续递归时无限循环
    for (const item of input) {
      result.push(deepToRaw(item, seen)); // 递归处理每个元素
    }
    return result as any;
  }

  // 处理Date对象：创建新的Date实例
  if (input instanceof Date) {
    return new Date(input.getTime()) as any;
  }

  // 处理Map
  if (input instanceof Map) {
    const result = new Map<any, any>();
    seen.set(input, result);
    for (const [key, value] of input) {
      // Map的键和值都需要递归转换
      result.set(deepToRaw(key, seen), deepToRaw(value, seen));
    }
    return result as any;
  }

  // 处理Set
  if (input instanceof Set) {
    const result = new Set<any>();
    seen.set(input, result);
    for (const value of input) {
      result.add(deepToRaw(value, seen));
    }
    return result as any;
  }

  // 如果是响应式对象，先获取其原始对象
  const source: any = isReactive(input) ? toRaw(input as any) : input;

  // 再次检查原始对象是否已经处理过
  if (seen.has(source)) {
    return seen.get(source);
  }

  // 处理普通对象（包括通过Object.create(null)创建的无原型对象）
  if (
    source &&
    typeof source === "object" &&
    (source.constructor === Object || source.constructor === null)
  ) {
    // 保持原型链的创建方式
    const result = Object.create(Object.getPrototypeOf(source));
    // 记录input和source都映射到同一个result，确保一致性
    seen.set(input as any, result);
    seen.set(source, result);
    
    // 递归处理所有自身属性（包括Symbol属性）
    for (const key of Reflect.ownKeys(source)) {
      result[key as any] = deepToRaw((source as any)[key], seen);
    }
    return result;
  }

  // 对于其他对象类型（如自定义类实例），直接返回原始对象
  return source;
}