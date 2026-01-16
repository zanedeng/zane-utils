import { getPathConcat, setPathConcat } from "../cache/pathCache";
import { deepEqual } from "../equality/deepEqual";
import { globalSeen } from "../internal/globalSeen";
import { isObject } from "../is/isObject";
import { REACTIVE_FLAG_IS_REACTIVE, REACTIVE_FLAG_RAW, REACTIVE_FLAG_SKIP } from "./constants";
import { EmitFunction, Path, StateEvent } from "./types";
import { track, trigger } from "./watchEffect";
import { wrapArray } from "./wrapArray";
import { wrapMap } from "./wrapMap";
import { wrapSet } from "./wrapSet";

/**
 * 检查一个对象是否是响应式代理
 * 
 * @description 通过检查对象是否具有 `__v_isReactive` 标志来判断是否为响应式代理
 * @param value - 要检查的值
 * @returns 如果是响应式代理则返回true，否则返回false
 * 
 * @example
 * const obj = reactive({ a: 1 });
 * console.log(isReactive(obj)); // true
 * console.log(isReactive({ a: 1 })); // false
 */
export function isReactive(value: any): boolean {
  return !!(value && value[REACTIVE_FLAG_IS_REACTIVE]);
}

/**
 * 返回响应式代理的原始、未代理的对象
 * 
 * @description 如果输入不是代理，则直接返回输入本身。递归解包直到找到原始对象
 * @template T - 值的类型
 * @param observed - 要获取原始值的对象（可能是响应式代理）
 * @returns 原始对象或输入值本身
 * 
 * @example
 * const original = { a: 1 };
 * const reactiveObj = reactive(original);
 * console.log(toRaw(reactiveObj) === original); // true
 */
export function toRaw<T>(observed: T): T {
  const raw = observed && (observed as any)[REACTIVE_FLAG_RAW];
  // 递归解包，直到找到真正的原始对象
  return raw ? toRaw(raw) : observed;
}

/**
 * 为对象创建响应式代理
 * 
 * @description 创建响应式代理来追踪对象属性的读取和修改，支持事件发射和依赖追踪
 * @template T - 对象类型，必须是object类型
 * @param obj - 要转换为响应式的原始对象
 * @param emit - 可选的事件发射函数，用于响应式状态变化时触发事件
 * @param path - 当前对象在响应式树中的路径，默认为空数组表示根对象
 * @returns 返回响应式代理对象
 * 
 * @remarks
 * 响应式系统特性：
 * 1. 支持循环引用检测，避免无限递归
 * 2. 支持事件发射，可以追踪状态变化
 * 3. 支持依赖追踪和触发更新
 * 4. 智能缓存路径计算，提高性能
 * 5. 深层次对象递归代理
 * 
 * @example
 * // 基本使用
 * const state = reactive({ a: 1, b: { c: 2 } });
 * 
 * @example
 * // 带事件发射
 * const state = reactive({ count: 0 }, (event) => {
 *   console.log('状态变化:', event);
 * });
 */
export function reactive<T extends object>(
  obj: T,
  emit?: EmitFunction,
  path: Path = []
): T {
  // 如果对象被标记为跳过响应式转换，直接返回原对象
  if ((obj as any)[REACTIVE_FLAG_SKIP]) {
    return obj;
  }

  // 防止循环引用导致的无限递归：如果对象已经在全局缓存中，直接返回缓存的代理
  if (globalSeen.has(obj)) return globalSeen.get(obj);

  // 如果这是根调用（路径为空）并且提供了emit函数，发射初始状态事件
  if (emit && path.length === 0) {
    try {
      const initialEvent: StateEvent = {
        action: "replace",
        path: [],
        newValue: obj,
      };
      emit(initialEvent);
    } catch (error) {
      console.error("Failed to emit initial reactive state:", error);
    }
  }

  // 针对不同类型的集合对象使用专门的包装函数
  if (Array.isArray(obj)) {
    return wrapArray(obj, emit, path) as T;
  }
  if (obj instanceof Map) {
    return wrapMap(obj, emit, path) as T;
  }
  if (obj instanceof Set) {
    return wrapSet(obj, emit, path) as T;
  }

  // 辅助函数：递归包装嵌套值
  function wrapValue(val: any, subPath: Path): any {
    // 基本类型直接返回，不需要包装
    if (!isObject(val)) return val;
    // 处理嵌套结构中的循环引用
    if (globalSeen.has(val)) return globalSeen.get(val);

    // 根据类型委托给专门的包装函数
    if (Array.isArray(val)) return wrapArray(val, emit, subPath);
    if (val instanceof Map) return wrapMap(val, emit, subPath);
    if (val instanceof Set) return wrapSet(val, emit, subPath);
    // Date对象不代理，返回副本以确保不可变性
    if (val instanceof Date) return new Date(val.getTime());

    // 默认对普通对象使用reactive包装
    return reactive(val, emit, subPath);
  }

  // 创建Proxy代理对象，拦截get、set和deleteProperty操作
  const proxy = new Proxy(obj, {
    /**
     * 拦截属性读取操作
     * 
     * @param target - 原始目标对象
     * @param prop - 被访问的属性名或Symbol
     * @param receiver - 代理对象或继承代理的对象
     * @returns 返回属性值，如果是对象则返回包装后的响应式版本
     */
    get(target: T, prop: string | symbol, receiver: any): any {
      // 特殊处理响应式标志属性
      if (prop === REACTIVE_FLAG_RAW) {
        return target; // 返回原始对象
      }
      if (prop === REACTIVE_FLAG_IS_REACTIVE) {
        return true; // 标识这是响应式对象
      }

      // 使用Reflect.get获取属性值
      const value = Reflect.get(target, prop, receiver);

      // 追踪属性访问，用于依赖收集
      track(target, prop);

      // 非对象值直接返回，不需要包装
      if (!isObject(value)) return value;

      // 计算嵌套属性的路径，使用缓存提高性能
      const propKey = String(prop);
      const pathKey =
        path.length > 0 ? `${path.join(".")}.${propKey}` : propKey;
      let newPath = getPathConcat(pathKey);

      if (newPath === undefined) {
        // 缓存未命中，计算新路径并缓存
        newPath = path.concat(propKey);
        setPathConcat(pathKey, newPath);
      }

      // 如果值是对象/集合，则包装成响应式版本
      return wrapValue(value, newPath);
    },

    /**
     * 拦截属性设置操作
     * 
     * @param target - 原始目标对象
     * @param prop - 要设置的属性名或Symbol
     * @param value - 要设置的新值
     * @param receiver - 代理对象或继承代理的对象
     * @returns 返回设置操作是否成功
     */
    set(target: T, prop: string | symbol, value: any, receiver: any): boolean {
      const oldValue = (target as any)[prop];

      // 避免不必要的触发：如果值没有变化，直接返回
      // 基本类型的快速路径比较
      if (oldValue === value) return true;
      // 对象/数组的深度相等检查
      if (
        isObject(oldValue) &&
        isObject(value) &&
        deepEqual(oldValue, value, new WeakMap())
      )
        return true; // 使用新的WeakMap进行深度相等比较

      // 检查属性描述符，判断是否存在自定义setter
      const descriptor = Reflect.getOwnPropertyDescriptor(target, prop);
      const result = Reflect.set(target, prop, value, receiver);

      // 只有在设置成功并且不是被自定义setter拦截的情况下才触发事件和更新
      if (result && (!descriptor || !descriptor.set)) {
        // 计算路径，使用缓存
        const propKey = String(prop);
        const pathKey =
          path.length > 0 ? `${path.join(".")}.${propKey}` : propKey;
        let newPath = getPathConcat(pathKey);

        if (newPath === undefined) {
          newPath = path.concat(propKey);
          setPathConcat(pathKey, newPath);
        }

        // 创建状态变化事件
        const event: StateEvent = {
          action: "set",
          path: newPath,
          oldValue,
          newValue: value,
        };

        // 如果有emit函数，发射事件
        emit?.(event);

        // 触发观察此属性的副作用
        trigger(target, prop);
      }
      return result;
    },

    /**
     * 拦截属性删除操作
     * 
     * @param target - 原始目标对象
     * @param prop - 要删除的属性名或Symbol
     * @returns 返回删除操作是否成功
     */
    deleteProperty(target: T, prop: string | symbol): boolean {
      const oldValue = (target as any)[prop];
      // 检查属性是否存在
      const hadProperty = Object.prototype.hasOwnProperty.call(target, prop);
      const result = Reflect.deleteProperty(target, prop);

      // 只有属性存在且删除成功时才触发事件和更新
      if (hadProperty && result) {
        // 计算路径，使用缓存
        const propKey = String(prop);
        const pathKey =
          path.length > 0 ? `${path.join(".")}.${propKey}` : propKey;
        let newPath = getPathConcat(pathKey);

        if (newPath === undefined) {
          newPath = path.concat(propKey);
          setPathConcat(pathKey, newPath);
        }

        // 创建删除事件
        const event: StateEvent = {
          action: "delete",
          path: newPath,
          oldValue,
        };

        // 如果有emit函数，发射事件
        emit?.(event);

        // 触发观察此属性的副作用
        trigger(target, prop);
      }

      return result;
    },
  });

  // 缓存代理对象，处理循环引用并提高性能
  globalSeen.set(obj, proxy);
  return proxy;
}