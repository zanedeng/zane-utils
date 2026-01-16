import { EmitFunction, Path, StateEvent } from "./types";
import { reactive } from "./reactive";
import { wrapArray } from "./wrapArray";
import { wrapSet } from "./wrapSet";
import { track, trigger } from "./watchEffect";
import { wrapperCache } from "../internal/wrapperCache";
import { globalSeen } from "../internal/globalSeen";
import { deepEqual } from "../equality/deepEqual";
import { getPathConcat, setPathConcat } from "../cache/pathCache";

/**
 * 包装Map为响应式代理
 * 
 * @description 为Map对象创建响应式代理，拦截Map操作（如set、delete、clear等）以实现响应式更新。
 * 支持事件发射、依赖追踪和深度响应式嵌套，确保Map中的键值对都是响应式的。
 * 
 * @template K - Map键的类型
 * @template V - Map值的类型
 * @param map - 要包装为响应式的原始Map对象
 * @param emit - 可选的事件发射函数，用于响应式状态变化时触发事件
 * @param path - 当前Map在响应式树中的路径，默认为空数组表示根Map
 * @returns 返回响应式代理Map
 * 
 * @remarks
 * Map包装特性：
 * 1. 拦截Map变异方法（set、delete、clear等）并触发相应事件
 * 2. 支持Map键值对的响应式访问和修改
 * 3. 自动包装嵌套对象/集合为响应式
 * 4. 使用缓存提高性能，避免重复包装
 * 5. 支持迭代方法（entries、values、keys等）的响应式包装
 * 6. 正确处理键和值的响应式包装，包括复杂对象键
 * 
 * @example
 * const map = wrapMap(new Map([['key1', 1]]), (event) => {
 *   console.log('Map变化:', event);
 * });
 * 
 * map.set('key2', { a: 2 }); // 触发map-set事件
 * map.get('key2').a = 3; // 触发set事件
 */
export function wrapMap<K, V>(
  map: Map<K, V>,
  emit?: EmitFunction,
  path: Path = []
): Map<K, V> {
  // 性能优化：如果已有缓存代理，直接返回缓存的代理
  const cachedProxy = wrapperCache.get(map);
  if (cachedProxy) return cachedProxy as Map<K, V>;
  // 防止循环引用：如果全局已见过此Map，返回缓存的代理
  if (globalSeen.has(map)) return globalSeen.get(map);

  // 方法缓存：避免每次调用时重新创建包装方法
  const methodCache: { [key: string | symbol]: Function } = {};

  // 创建Map的Proxy代理
  const proxy = new Proxy(map, {
    /**
     * 拦截Map属性访问操作
     * 
     * @param target - 原始目标Map
     * @param prop - 被访问的属性名或Symbol
     * @param receiver - 代理对象或继承代理的对象
     * @returns 返回属性值，对于Map方法会返回包装后的版本
     */
    get(target: Map<K, V>, prop: string | symbol, receiver: any): any {
      // 追踪属性访问，收集依赖
      track(target, prop);

      // 对于迭代相关方法，额外追踪Symbol.iterator依赖
      if (
        prop === Symbol.iterator ||
        prop === "entries" ||
        prop === "values" ||
        prop === "keys" ||
        prop === "forEach"
      ) {
        track(target, Symbol.iterator);
      }

      // 如果方法已缓存，直接返回缓存的方法
      if (methodCache[prop]) {
        return methodCache[prop];
      }

      // 处理set方法：设置键值对，触发map-set事件
      if (prop === "set") {
        methodCache[prop] = function (key: K, value: V): Map<K, V> {
          const existed = target.has(key);
          const oldValue = target.get(key);
          const oldSize = target.size;

          // 避免不必要的触发：如果值没有变化，直接返回
          if (oldValue === value) return receiver;
          // 深度相等检查对象值
          if (
            oldValue &&
            typeof oldValue === "object" &&
            value &&
            typeof value === "object" &&
            deepEqual(oldValue, value, new WeakMap())
          )
            return receiver;

          // 执行原始set操作
          target.set(key, value);
          const newSize = target.size;

          // 计算路径，使用缓存优化
          const pathKey = path.join(".");
          let cachedPath = getPathConcat(pathKey);
          if (cachedPath === undefined) {
            cachedPath = path;
            setPathConcat(pathKey, cachedPath);
          }

          // 创建map-set事件
          const event: StateEvent = {
            action: "map-set",
            path: cachedPath,
            key,
            oldValue,
            newValue: value,
          };
          emit?.(event);

          // 根据是新增键还是更新值来触发不同的更新
          if (!existed) {
            // 新增键：触发迭代器和size更新
            trigger(target, Symbol.iterator);
            if (oldSize !== newSize) {
              trigger(target, "size");
            }
          } else {
            // 更新值：触发该键的更新
            trigger(target, String(key));
          }

          return receiver;
        };
        return methodCache[prop];
      }
      
      // 处理delete方法：删除键值对，触发map-delete事件
      if (prop === "delete") {
        methodCache[prop] = function (key: K): boolean {
          const existed = target.has(key);
          if (!existed) return false;

          const oldValue = target.get(key);
          const oldSize = target.size;

          // 执行原始delete操作
          const result = target.delete(key);
          const newSize = target.size;

          if (result) {
            const pathKey = path.join(".");
            let cachedPath = getPathConcat(pathKey);
            if (cachedPath === undefined) {
              cachedPath = path;
              setPathConcat(pathKey, cachedPath);
            }

            // 创建map-delete事件
            const event: StateEvent = {
              action: "map-delete",
              path: cachedPath,
              key,
              oldValue,
            };
            emit?.(event);

            // 触发迭代器、size和该键的更新
            trigger(target, Symbol.iterator);
            if (oldSize !== newSize) {
              trigger(target, "size");
            }
            trigger(target, String(key));
          }

          return result;
        };
        return methodCache[prop];
      }
      
      // 处理clear方法：清空Map，触发map-clear事件
      if (prop === "clear") {
        methodCache[prop] = function (): void {
          const oldSize = target.size;
          if (oldSize === 0) return;

          // 执行原始clear操作
          target.clear();
          const newSize = target.size;

          // 创建map-clear事件
          const event: StateEvent = {
            action: "map-clear",
            path: path,
            key: null,
          };
          emit?.(event);

          // 触发迭代器和size更新
          trigger(target, Symbol.iterator);
          if (oldSize !== newSize) {
            trigger(target, "size");
          }
        };
        return methodCache[prop];
      }
      
      // 处理get方法：获取值，返回响应式包装的版本
      if (prop === "get") {
        methodCache[prop] = function (key: K): any {
          // 追踪该键的访问依赖
          track(target, String(key));
          const value = target.get(key);

          // 非对象值直接返回
          if (!value || typeof value !== "object") return value;
          // 检查循环引用
          if (globalSeen.has(value)) return globalSeen.get(value);

          // 重用嵌套对象的现有代理（如果可用）
          const cachedValueProxy = wrapperCache.get(value);
          if (cachedValueProxy) return cachedValueProxy;

          // 计算嵌套路径，使用缓存优化
          const keyString = String(key);
          const pathKey =
            path.length > 0 ? `${path.join(".")}.${keyString}` : keyString;
          let newPath = getPathConcat(pathKey);

          if (newPath === undefined) {
            newPath = path.concat(keyString);
            setPathConcat(pathKey, newPath);
          }

          // 根据类型选择相应的包装函数
          if (value instanceof Map) return wrapMap(value, emit, newPath);
          if (value instanceof Set) return wrapSet(value, emit, newPath);
          if (Array.isArray(value)) return wrapArray(value, emit, newPath);
          if (value instanceof Date) return new Date(value.getTime()); // Date对象返回副本
          return reactive(value, emit, newPath);
        };
        return methodCache[prop];
      }
      
      // 处理has方法：检查键是否存在
      if (prop === "has") {
        // 追踪迭代器依赖（has方法会影响迭代结果）
        track(target, Symbol.iterator);
        methodCache[prop] = function (key: K): boolean {
          // 追踪该键的访问依赖
          track(target, String(key));
          return target.has(key);
        }.bind(target);
        return methodCache[prop];
      }

      // 处理迭代相关方法：确保迭代器返回的值是响应式的
      if (
        prop === Symbol.iterator ||
        prop === "entries" ||
        prop === "values" ||
        prop === "keys" ||
        prop === "forEach"
      ) {
        track(target, Symbol.iterator);
        const originalMethod = Reflect.get(target, prop, receiver);

        // 特殊处理forEach方法，确保回调函数接收响应式的键和值
        if (prop === "forEach") {
          methodCache[prop] = (
            callbackfn: (value: V, key: K, map: Map<K, V>) => void,
            thisArg?: any
          ): void => {
            // 使用响应式包装的entries迭代器进行遍历
            const entriesIterator = proxy.entries();
            for (const [key, value] of entriesIterator) {
              callbackfn.call(thisArg, value, key, proxy);
            }
          };
          return methodCache[prop];
        }

        // 为迭代方法创建生成器函数，包装迭代器返回的键和值
        methodCache[prop] = function* (...args: any[]) {
          const iterator = originalMethod.apply(target, args);

          // 遍历原始迭代器
          for (const entry of iterator) {
            let keyToWrap = entry;
            let valueToWrap = entry;
            let isEntry = false;

            // 对于entries和Symbol.iterator，entry是[key, value]数组
            if (prop === "entries" || prop === Symbol.iterator) {
              keyToWrap = entry[0];
              valueToWrap = entry[1];
              isEntry = true;
            }

            // 包装键（如果是对象）
            let wrappedKey = keyToWrap;
            if (isEntry && keyToWrap && typeof keyToWrap === "object") {
              if (globalSeen.has(keyToWrap)) {
                // 如果已存在代理，使用缓存的代理
                wrappedKey = globalSeen.get(keyToWrap);
              } else {
                // 计算键的路径并包装为响应式
                const pathKey =
                  path.length > 0
                    ? `${path.join(".")}.${String(keyToWrap)}`
                    : String(keyToWrap);
                let keyPath = getPathConcat(pathKey);
                if (keyPath === undefined) {
                  keyPath = path.concat(String(keyToWrap));
                  setPathConcat(pathKey, keyPath);
                }
                wrappedKey = reactive(keyToWrap, emit, keyPath);
              }
            }

            // 包装值（如果是对象）
            let wrappedValue = valueToWrap;
            if (valueToWrap && typeof valueToWrap === "object") {
              if (globalSeen.has(valueToWrap)) {
                // 如果已存在代理，使用缓存的代理
                wrappedValue = globalSeen.get(valueToWrap);
              } else {
                // 重用现有代理（如果可用）
                const cachedValueProxy = wrapperCache.get(valueToWrap);
                if (cachedValueProxy) {
                  wrappedValue = cachedValueProxy;
                } else {
                  // 计算值的路径
                  const keyString = String(keyToWrap);
                  const pathKey =
                    path.length > 0
                      ? `${path.join(".")}.${keyString}`
                      : keyString;
                  let newPath = getPathConcat(pathKey);
                  if (newPath === undefined) {
                    newPath = path.concat(keyString);
                    setPathConcat(pathKey, newPath);
                  }
                  // 根据类型选择相应的包装函数
                  if (valueToWrap instanceof Map)
                    wrappedValue = wrapMap(valueToWrap, emit, newPath);
                  else if (valueToWrap instanceof Set)
                    wrappedValue = wrapSet(valueToWrap, emit, newPath);
                  else if (Array.isArray(valueToWrap))
                    wrappedValue = wrapArray(valueToWrap, emit, newPath);
                  else if (valueToWrap instanceof Date)
                    wrappedValue = new Date(valueToWrap.getTime());
                  else wrappedValue = reactive(valueToWrap, emit, newPath);
                }
              }
            }

            // 根据方法类型返回相应的包装后的值
            if (prop === "entries" || prop === Symbol.iterator) {
              yield [wrappedKey, wrappedValue];
            } else if (prop === "values") {
              yield wrappedValue;
            } else {
              yield wrappedKey;
            }
          }
        };
        return methodCache[prop];
      }

      // 处理size属性
      if (prop === "size") {
        track(target, "size");
        return target.size;
      }

      // 转发constructor属性以支持instanceof检查
      if (prop === "constructor") {
        return Map;
      }

      // 对于其他属性，使用默认行为
      const value = Reflect.get(target, prop, receiver);
      // 确保函数绑定到原始目标（保持正确的this上下文）
      if (typeof value === "function") {
        return value.bind(target);
      }
      return value;
    },
  });

  // 缓存代理对象，处理循环引用并提高性能
  globalSeen.set(map, proxy);
  wrapperCache.set(map, proxy);
  return proxy;
}