import { EmitFunction, Path, StateEvent } from "./types";
import { reactive } from "./reactive";
import { wrapMap } from "./wrapMap";
import { wrapSet } from "./wrapSet";
import { track, trigger } from "./watchEffect";
import { deepEqual } from "../equality/deepEqual";
import { getPathConcat, setPathConcat } from "../cache/pathCache";
import { wrapperCache } from "../internal/wrapperCache";
import { globalSeen } from "../internal/globalSeen";
import { isObject } from "../is/isObject";

/**
 * 包装数组为响应式代理
 * 
 * @description 为数组创建响应式代理，拦截数组操作（如push、pop、splice等）以实现响应式更新。
 * 支持事件发射、依赖追踪和深度响应式嵌套。
 * 
 * @template T - 数组类型
 * @param arr - 要包装为响应式的原始数组
 * @param emit - 可选的事件发射函数，用于响应式状态变化时触发事件
 * @param path - 当前数组在响应式树中的路径，默认为空数组表示根数组
 * @returns 返回响应式代理数组
 * 
 * @remarks
 * 数组包装特性：
 * 1. 拦截数组变异方法（push、pop、splice等）并触发相应事件
 * 2. 支持数组索引访问的响应式追踪
 * 3. 自动包装嵌套对象/数组为响应式
 * 4. 使用缓存提高性能，避免重复包装
 * 5. 支持Symbol.iterator和其他迭代方法的依赖追踪
 * 
 * @example
 * const arr = wrapArray([1, 2, { a: 3 }], (event) => {
 *   console.log('数组变化:', event);
 * });
 * 
 * arr.push(4); // 触发array-push事件
 * arr[2].a = 5; // 触发set事件
 */
export function wrapArray<T extends any[]>(
  arr: T,
  emit?: EmitFunction,
  path: Path = []
): T {
  // 性能优化：如果已有缓存代理，直接返回缓存的代理
  const cachedProxy = wrapperCache.get(arr);
  if (cachedProxy) return cachedProxy as T;
  // 防止循环引用：如果全局已见过此数组，返回缓存的代理
  if (globalSeen.has(arr)) return globalSeen.get(arr);

  // 方法缓存：避免每次调用时重新创建包装方法
  const methodCache: { [key: string | symbol]: Function } = {};

  // 创建数组的Proxy代理
  const proxy = new Proxy(arr, {
    /**
     * 拦截数组属性访问操作
     * 
     * @param target - 原始目标数组
     * @param prop - 被访问的属性名或Symbol
     * @param receiver - 代理对象或继承代理的对象
     * @returns 返回属性值，对于数组元素会返回响应式包装版本
     */
    get(target: T, prop: string | symbol, receiver: any): any {
      // 追踪属性访问，收集依赖
      track(target, prop);

      // 如果方法已缓存，直接返回缓存的方法
      if (methodCache[prop]) {
        return methodCache[prop];
      }

      // 处理需要自定义逻辑和事件发射的数组变异方法
      switch (prop) {
        case "push":
          // 追踪length变化
          track(target, "length");
          methodCache[prop] = function (...items: any[]): number {
            const oldLength = target.length;
            const result = target.push(...items);
            const newLength = target.length;
            if (items.length > 0) {
              const event: StateEvent = {
                action: "array-push",
                path: path,
                key: oldLength, // 起始索引是原数组长度
                items: items,
              };
              emit?.(event);
              // 触发迭代器更新，影响依赖数组迭代的操作
              trigger(target, Symbol.iterator);
              if (oldLength !== newLength) {
                // 长度变化时触发length属性更新
                trigger(target, "length");
              }
            }
            return result;
          };
          return methodCache[prop];
        case "pop":
          track(target, "length");
          methodCache[prop] = function (): any {
            if (target.length === 0) return undefined;
            const oldLength = target.length;
            const poppedIndex = oldLength - 1;
            const oldValue = target[poppedIndex];
            const result = target.pop();
            const newLength = target.length;
            const event: StateEvent = {
              action: "array-pop",
              path: path,
              key: poppedIndex,
              oldValue: oldValue,
            };
            emit?.(event);
            trigger(target, Symbol.iterator);
            if (oldLength !== newLength) {
              trigger(target, "length");
            }
            return result;
          };
          return methodCache[prop];
        case "shift":
          track(target, "length");
          methodCache[prop] = function (): any {
            if (target.length === 0) return undefined;
            const oldLength = target.length;
            const oldValue = target[0];
            const result = target.shift();
            const newLength = target.length;
            const event: StateEvent = {
              action: "array-shift",
              path: path,
              key: 0,
              oldValue: oldValue,
            };
            emit?.(event);
            trigger(target, Symbol.iterator);
            if (oldLength !== newLength) {
              trigger(target, "length");
            }
            return result;
          };
          return methodCache[prop];
        case "unshift":
          track(target, "length");
          methodCache[prop] = function (...items: any[]): number {
            const oldLength = target.length;
            const result = target.unshift(...items);
            const newLength = target.length;
            if (items.length > 0) {
              const event: StateEvent = {
                action: "array-unshift",
                path: path,
                key: 0,
                items: items,
              };
              emit?.(event);
              trigger(target, Symbol.iterator);
              if (oldLength !== newLength) {
                trigger(target, "length");
              }
            }
            return result;
          };
          return methodCache[prop];
        case "splice":
          track(target, "length");
          methodCache[prop] = function (
            start: number,
            deleteCount?: number,
            ...items: any[]
          ): any[] {
            const oldLength = target.length;
            // 计算实际的起始索引，处理负数索引
            const actualStart =
              start < 0
                ? Math.max(target.length + start, 0)
                : Math.min(start, target.length);
            // 计算实际删除数量
            const deleteCountNum =
              deleteCount === undefined
                ? target.length - actualStart
                : Number(deleteCount);
            const actualDeleteCount = Math.min(
              deleteCountNum,
              target.length - actualStart
            );
            // 获取被删除的元素
            const deletedItems = target.slice(
              actualStart,
              actualStart + actualDeleteCount
            );

            const result = target.splice(start, deleteCountNum, ...items);
            const newLength = target.length;

            if (actualDeleteCount > 0 || items.length > 0) {
              const event: StateEvent = {
                action: "array-splice",
                path: path,
                key: actualStart,
                deleteCount: actualDeleteCount,
                items: items.length > 0 ? items : undefined,
                oldValues: deletedItems.length > 0 ? deletedItems : undefined,
              };
              emit?.(event);
              trigger(target, Symbol.iterator);
              if (oldLength !== newLength) {
                trigger(target, "length");
              }
            }
            return result;
          };
          return methodCache[prop];
        // 为find方法特殊包装，确保返回的元素是响应式的
        case "find": {
          // 追踪迭代器，确保数组内容变化时find能重新执行
          track(target, Symbol.iterator);
          if (!methodCache[prop]) {
            methodCache[prop] = function (
              predicate: (value: any, index: number, obj: any[]) => boolean,
              thisArg?: any
            ) {
              // 使用原型方法查找索引
              const idx = Array.prototype.findIndex.call(target, predicate, thisArg);
              if (idx === -1) return undefined;
              const value = target[idx];
              // 非对象值直接返回
              if (!isObject(value)) return value;

              // 为找到的索引构造路径，并像数字索引访问一样进行包装
              const propKey = String(idx);
              const pathKey =
                path.length > 0 ? `${path.join(".")}.${propKey}` : propKey;
              let newPath = getPathConcat(pathKey);
              if (newPath === undefined) {
                newPath = path.concat(propKey);
                setPathConcat(pathKey, newPath);
              }

              // 检查缓存和循环引用
              if (globalSeen.has(value)) return globalSeen.get(value);
              const cachedValueProxy = wrapperCache.get(value);
              if (cachedValueProxy) return cachedValueProxy;

              // 根据类型选择相应的包装函数
              if (Array.isArray(value)) return wrapArray(value, emit, newPath);
              if (value instanceof Map) return wrapMap(value, emit, newPath);
              if (value instanceof Set) return wrapSet(value, emit, newPath);
              if (value instanceof Date) return new Date(value.getTime());
              return reactive(value, emit, newPath);
            };
          }
          return methodCache[prop];
        }
        // 为at方法特殊包装，确保返回的元素是响应式的
        case "at": {
          track(target, Symbol.iterator);
          if (!methodCache[prop]) {
            methodCache[prop] = function (index: number): any {
              // 模拟Array.prototype.at以支持负索引
              let idx = Number(index);
              if (!Number.isInteger(idx)) idx = Math.trunc(idx);
              if (idx < 0) idx = target.length + idx;
              if (idx < 0 || idx >= target.length) return undefined;

              const value = target[idx];
              if (!isObject(value)) return value;

              const propKey = String(idx);
              const pathKey =
                path.length > 0 ? `${path.join(".")}.${propKey}` : propKey;
              let newPath = getPathConcat(pathKey);
              if (newPath === undefined) {
                newPath = path.concat(propKey);
                setPathConcat(pathKey, newPath);
              }

              if (globalSeen.has(value)) return globalSeen.get(value);
              const cachedValueProxy = wrapperCache.get(value);
              if (cachedValueProxy) return cachedValueProxy;

              if (Array.isArray(value)) return wrapArray(value, emit, newPath);
              if (value instanceof Map) return wrapMap(value, emit, newPath);
              if (value instanceof Set) return wrapSet(value, emit, newPath);
              if (value instanceof Date) return new Date(value.getTime());
              return reactive(value, emit, newPath);
            };
          }
          return methodCache[prop];
        }
        // 处理依赖迭代状态的方法，需要追踪Symbol.iterator
        case Symbol.iterator:
        case "values":
        case "keys":
        case "entries":
        case "forEach":
        case "map":
        case "filter":
        case "reduce":
        case "reduceRight":
        case "findIndex":
        case "every":
        case "some":
        case "join":
          track(target, Symbol.iterator);
          // 降级到默认行为（通常需要绑定this）
          break;
        case "length":
          // 单独追踪length属性
          track(target, "length");
          return Reflect.get(target, prop, receiver);
      }

      // 对于未特殊处理的情况，使用Reflect.get获取值
      const value = Reflect.get(target, prop, receiver);

      // 判断属性访问是否是数字数组索引访问
      const isNumericIndex =
        typeof prop === "number" ||
        (typeof prop === "string" && !isNaN(parseInt(prop, 10)));

      if (isNumericIndex) {
        // 追踪数字索引的访问
        track(target, String(prop));
        // 非对象值直接返回
        if (!isObject(value)) return value;
        // 检查循环引用
        if (globalSeen.has(value)) return globalSeen.get(value);

        // 重用嵌套对象/数组的现有代理（如果可用）
        const cachedValueProxy = wrapperCache.get(value);
        if (cachedValueProxy) return cachedValueProxy;

        // 计算元素的嵌套路径，使用缓存优化性能
        const propKey = String(prop);
        const pathKey =
          path.length > 0 ? `${path.join(".")}.${propKey}` : propKey;
        let newPath = getPathConcat(pathKey);

        if (newPath === undefined) {
          newPath = path.concat(propKey);
          setPathConcat(pathKey, newPath);
        }

        // 递归包装嵌套结构
        if (Array.isArray(value)) return wrapArray(value, emit, newPath);
        if (value instanceof Map) return wrapMap(value, emit, newPath);
        if (value instanceof Set) return wrapSet(value, emit, newPath);
        if (value instanceof Date) return new Date(value.getTime()); // Date对象不代理，返回副本以确保不可变性
        return reactive(value, emit, newPath);
      }

      // 确保直接访问的函数绑定到原始目标（保持正确的this上下文）
      if (typeof value === "function") {
        return value.bind(target);
      }
      return value;
    },

    /**
     * 拦截数组属性设置操作
     * 
     * @param target - 原始目标数组
     * @param prop - 要设置的属性名或Symbol
     * @param value - 要设置的新值
     * @param receiver - 代理对象或继承代理的对象
     * @returns 返回设置操作是否成功
     */
    set(target: T, prop: string | symbol, value: any, receiver: any): boolean {
      const oldValue = (target as any)[prop];

      // 避免不必要的触发：如果值没有变化，直接返回
      if (oldValue === value) return true;
      // 深度相等检查对象
      if (
        isObject(oldValue) &&
        isObject(value) &&
        deepEqual(oldValue, value, new WeakMap())
      )
        return true;

      // 检查属性描述符，判断是否存在自定义setter
      const descriptor = Reflect.getOwnPropertyDescriptor(target, prop);
      const result = Reflect.set(target, prop, value, receiver);

      const isNumericIndex =
        typeof prop === "number" ||
        (typeof prop === "string" && !isNaN(parseInt(String(prop))));

      // 只有在设置成功并且不是被自定义setter拦截的情况下才触发事件和更新
      // （除非是直接的数字索引设置，它没有descriptor.set）
      if (result && (!descriptor || !descriptor.set || isNumericIndex)) {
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
        emit?.(event);
        // 触发观察此属性的副作用
        trigger(target, prop);
      }
      return result;
    },
  });

  // 缓存代理对象，处理循环引用并提高性能
  globalSeen.set(arr, proxy);
  wrapperCache.set(arr, proxy);
  return proxy;
}