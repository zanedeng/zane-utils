import { EmitFunction, Path, StateEvent } from "./types";
import { reactive } from "./reactive";
import { wrapArray } from "./wrapArray";
import { wrapMap } from "./wrapMap";
import { track, trigger } from "./watchEffect";
import { wrapperCache } from "../internal/wrapperCache";
import { globalSeen } from "../internal/globalSeen";
import { getPathConcat, setPathConcat } from "../cache/pathCache";

/**
 * 包装Set为响应式代理
 * 
 * @description 为Set对象创建响应式代理，拦截Set操作（如add、delete、clear等）以实现响应式更新。
 * 支持事件发射、依赖追踪和深度响应式嵌套，确保Set中的元素都是响应式的。
 * 
 * @template T - Set元素类型
 * @param set - 要包装为响应式的原始Set对象
 * @param emit - 可选的事件发射函数，用于响应式状态变化时触发事件
 * @param path - 当前Set在响应式树中的路径，默认为空数组表示根Set
 * @returns 返回响应式代理Set
 * 
 * @remarks
 * Set包装特性：
 * 1. 拦截Set变异方法（add、delete、clear等）并触发相应事件
 * 2. 支持Set元素的响应式访问
 * 3. 自动包装嵌套对象/集合为响应式
 * 4. 使用缓存提高性能，避免重复包装
 * 5. 支持迭代方法（values、entries、keys等）的响应式包装
 * 6. 正确处理Set元素的响应式包装，支持复杂对象元素
 * 
 * @example
 * const set = wrapSet(new Set([1, 2, 3]), (event) => {
 *   console.log('Set变化:', event);
 * });
 * 
 * set.add({ a: 4 }); // 触发set-add事件
 * // 注意：Set元素是值而非引用，直接修改元素不会触发更新
 */
export function wrapSet<T>(
  set: Set<T>,
  emit?: EmitFunction,
  path: Path = []
): Set<T> {
  // 性能优化：如果已有缓存代理，直接返回缓存的代理
  const cachedProxy = wrapperCache.get(set);
  if (cachedProxy) return cachedProxy as Set<T>;
  // 防止循环引用：如果全局已见过此Set，返回缓存的代理
  if (globalSeen.has(set)) return globalSeen.get(set);

  // 方法缓存：避免每次调用时重新创建包装方法
  const methodCache: { [key: string | symbol]: Function } = {};

  // 创建Set的Proxy代理
  const proxy = new Proxy(set, {
    /**
     * 拦截Set属性访问操作
     * 
     * @param target - 原始目标Set
     * @param prop - 被访问的属性名或Symbol
     * @param receiver - 代理对象或继承代理的对象
     * @returns 返回属性值，对于Set方法会返回包装后的版本
     */
    get(target: Set<T>, prop: string | symbol, receiver: any): any {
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

      // 处理add方法：添加元素，触发set-add事件
      if (prop === "add") {
        methodCache[prop] = function (value: T): Set<T> {
          const existed = target.has(value);
          const oldSize = target.size;

          // 只有元素不存在时才执行添加操作
          if (!existed) {
            target.add(value);
            const newSize = target.size;

            // 创建set-add事件
            const event: StateEvent = {
              action: "set-add",
              path: path,
              value: value,
            };
            emit?.(event);
            // 触发迭代器和size更新
            trigger(target, Symbol.iterator);
            if (oldSize !== newSize) {
              trigger(target, "size");
            }
          }
          return receiver;
        };
        return methodCache[prop];
      }
      
      // 处理delete方法：删除元素，触发set-delete事件
      if (prop === "delete") {
        methodCache[prop] = function (value: T): boolean {
          const existed = target.has(value);
          const oldSize = target.size;

          if (existed) {
            const oldValue = value;
            const result = target.delete(value);
            const newSize = target.size;

            if (result) {
              // 创建set-delete事件
              const event: StateEvent = {
                action: "set-delete",
                path: path,
                value: value,
                oldValue: oldValue,
              };
              emit?.(event);
              // 触发迭代器和size更新
              trigger(target, Symbol.iterator);
              if (oldSize !== newSize) {
                trigger(target, "size");
              }
            }
            return result;
          }
          return false;
        };
        return methodCache[prop];
      }
      
      // 处理clear方法：清空Set，触发set-clear事件
      if (prop === "clear") {
        methodCache[prop] = function (): void {
          const oldSize = target.size;
          if (oldSize === 0) return;

          target.clear();
          const newSize = target.size;

          // 创建set-clear事件
          const event: StateEvent = {
            action: "set-clear",
            path: path,
            value: null,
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
      
      // 处理has方法：检查元素是否存在
      if (prop === "has") {
        // 追踪迭代器依赖（has方法会影响迭代结果）
        track(target, Symbol.iterator);
        methodCache[prop] = function (value: T): boolean {
          // 对于基本类型（string、number、symbol），追踪该值的依赖
          if (
            typeof value === "string" ||
            typeof value === "number" ||
            typeof value === "symbol"
          ) {
            track(target, String(value));
          }
          return target.has(value);
        }.bind(target);
        return methodCache[prop];
      }
      
      // 处理迭代相关方法：确保迭代器返回的值是响应式的
      if (
        prop === "values" ||
        prop === Symbol.iterator ||
        prop === "entries" ||
        prop === "keys" ||
        prop === "forEach"
      ) {
        // 追踪迭代器依赖
        track(target, Symbol.iterator);
        const originalMethod = Reflect.get(target, prop, receiver);

        // 特殊处理forEach方法，确保回调函数接收响应式的值
        if (prop === "forEach") {
          methodCache[prop] = (
            callbackfn: (value: T, value2: T, set: Set<T>) => void,
            thisArg?: any
          ): void => {
            // 使用响应式包装的values迭代器进行遍历
            const valuesIterator = proxy.values();
            for (const value of valuesIterator) {
              // Set的forEach回调接收三个参数：值、相同的值、Set本身
              callbackfn.call(thisArg, value, value, proxy);
            }
          };
          return methodCache[prop];
        }
        
        // 为迭代方法创建生成器函数，包装迭代器返回的值
        methodCache[prop] = function* (...args: any[]) {
          let index = 0; // 用于追踪遍历顺序和构建路径
          const iterator = originalMethod.apply(target, args);

          // 遍历原始迭代器
          for (const entry of iterator) {
            let valueToWrap = entry;
            // entries方法返回[key, value]数组，但Set的键和值是相同的
            if (prop === "entries") {
              valueToWrap = entry[1];
            }

            // 追踪当前索引的访问（用于依赖追踪）
            track(target, String(index));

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
                  // 计算值的路径（使用索引作为路径的一部分）
                  const keyForPath = String(index);
                  const pathKey =
                    path.length > 0
                      ? `${path.join(".")}.${keyForPath}`
                      : keyForPath;
                  let newPath = getPathConcat(pathKey);
                  if (newPath === undefined) {
                    newPath = path.concat(keyForPath);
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
                    wrappedValue = new Date(valueToWrap.getTime()); // Date对象返回副本
                  else wrappedValue = reactive(valueToWrap, emit, newPath);
                }
              }
            }

            // 根据方法类型返回相应的包装后的值
            if (prop === "entries") {
              // Set的entries返回[key, value]数组，但键和值相同
              yield [wrappedValue, wrappedValue];
            } else {
              // values、Symbol.iterator、keys方法返回单个值
              yield wrappedValue;
            }
            index++; // 递增索引，用于下一个元素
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
        return Set;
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
  globalSeen.set(set, proxy);
  wrapperCache.set(set, proxy);
  return proxy;
}