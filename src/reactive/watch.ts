import { watchEffect } from './watchEffect';
import { isRef } from './ref';
import { isComputed } from './computed';
import { WatchSource, UnwrapWatchSource, UnwrapWatchSources, WatchOptions } from './types';
import { deepEqual } from '../equality/deepEqual';
import { deepClone } from '../object/deepClone';
import { traverse } from './traverse';

type WatchCallback<T, O> = (newValue: T, oldValue: O) => void;
type WatchStopHandle = () => void;

/**
 * 监听多个响应式源的变化
 * 
 * @overload
 * @description 监听多个响应式源的变化，回调函数接收解包后的新值和旧值
 * @template T - 监听源元组类型
 * @template Immediate - 是否立即执行回调的标记类型
 * @param sources - 要监听的源数组
 * @param callback - 变化回调函数
 * @param options - 监听选项
 * @returns 停止监听的句柄函数
 */
export function watch<
  T extends readonly WatchSource<unknown>[],
  Immediate extends Readonly<boolean> = false
>(
  sources: [...T],
  callback: WatchCallback<
    UnwrapWatchSources<T>,
    Immediate extends true ? (UnwrapWatchSources<T> | undefined) : UnwrapWatchSources<T>
  >,
  options?: WatchOptions
): WatchStopHandle;

/**
 * 监听单个getter函数的变化
 * 
 * @overload
 * @description 监听单个getter函数的变化，回调函数接收新值和旧值
 * @template T - getter返回值的类型
 * @template Immediate - 是否立即执行回调的标记类型
 * @param source - getter函数
 * @param callback - 变化回调函数
 * @param options - 监听选项
 * @returns 停止监听的句柄函数
 */
export function watch<T, Immediate extends Readonly<boolean> = false>(
  source: () => T,
  callback: WatchCallback<T, Immediate extends true ? T | undefined : T>,
  options?: WatchOptions
): WatchStopHandle;

/**
 * 监听单个WatchSource的变化
 * 
 * @overload
 * @description 监听单个WatchSource（Ref、ComputedRef或响应式对象）的变化
 * @template T - 监听源的类型
 * @template Immediate - 是否立即执行回调的标记类型
 * @param source - 要监听的源
 * @param callback - 变化回调函数
 * @param options - 监听选项
 * @returns 停止监听的句柄函数
 */
export function watch<T, Immediate extends Readonly<boolean> = false>(
  source: WatchSource<T>,
  callback: WatchCallback<
    UnwrapWatchSource<T>,
    Immediate extends true ? (UnwrapWatchSource<T> | undefined) : UnwrapWatchSource<T>
  >,
  options?: WatchOptions
): WatchStopHandle;

/**
 * 监听响应式源的变化并在变化时执行回调
 * 
 * @description 监听一个或多个响应式源的变化，并在变化时执行回调函数。支持深度监听、
 * 立即执行等选项，能够处理Ref、ComputedRef、响应式对象和getter函数等多种源类型。
 * 
 * @param source - 单个监听源或监听源数组
 * @param callback - 变化时执行的回调函数，接收新值和旧值
 * @param options - 监听选项，包括immediate和deep等
 * @returns 停止监听的函数句柄
 * 
 * @remarks
 * watch与watchEffect的区别：
 * 1. watch需要显式指定监听源，watchEffect自动追踪依赖
 * 2. watch提供新旧值对比，watchEffect只运行副作用
 * 3. watch支持配置立即执行和深度监听
 * 
 * @example
 * // 监听单个ref
 * const count = ref(0);
 * watch(count, (newVal, oldVal) => {
 *   console.log(`count changed from ${oldVal} to ${newVal}`);
 * });
 * 
 * @example
 * // 监听多个源
 * const x = ref(0);
 * const y = ref(0);
 * watch([x, y], ([newX, newY], [oldX, oldY]) => {
 *   console.log(`x: ${oldX}→${newX}, y: ${oldY}→${newY}`);
 * });
 * 
 * @example
 * // 监听getter函数
 * const state = reactive({ a: 1, b: 2 });
 * watch(() => state.a + state.b, (sum) => {
 *   console.log(`sum changed to ${sum}`);
 * });
 */
export function watch<T>(
  source: WatchSource<T> | readonly WatchSource<any>[],
  callback: WatchCallback<any, any>,
  options: WatchOptions = {}
): WatchStopHandle {
  // 解构选项，设置默认值
  const { immediate = false, deep = true } = options;

  // 判断是否是多源监听
  const isMultiSource = Array.isArray(source);
  
  /**
   * 获取当前值的函数
   * 
   * @description 根据源类型获取当前值，处理ref、computed、函数和普通值
   * @returns 当前监听源的值（如果是多源则返回数组）
   */
  const getter = (): any => {
    if (isMultiSource) {
      // 多源：遍历每个源获取其值
      return (source as any[]).map(s => {
        if (isRef(s)) return s.value;
        if (isComputed(s)) return s.value;
        if (typeof s === 'function') return (s as Function)();
        return s;
      });
    }
    // 单源：根据类型获取值
    if (isRef(source)) return source.value;
    if (isComputed(source)) return source.value;
    if (typeof source === 'function') return (source as Function)();
    return source;
  };

  let oldValue: any; // 存储旧值
  let initialized = false; // 标记是否已初始化

  // 创建watchEffect来追踪依赖并响应变化
  const stopEffect = watchEffect(() => {
    // 获取当前值
    let currentValue = getter();

    // 如果启用深度监听，遍历当前值以收集深层依赖
    if (deep) {
        traverse(currentValue);
    }

    /**
     * 执行变化检测和回调的任务函数
     * 
     * @description 比较新旧值，如果有变化则执行回调，处理初始化逻辑
     */
    const job = () => {
      if (initialized) {
          // 已经初始化过，需要检测是否有变化
          let hasChanged = false;
          
          if (isMultiSource) {
            // 多源变化检测
            if (!Array.isArray(oldValue) || currentValue.length !== oldValue.length) {
              hasChanged = true;
            } else {
              // 逐个比较每个源的值
              hasChanged = currentValue.some((val: any, i: number) => {
                return deep ? !deepEqual(val, oldValue[i]) : val !== oldValue[i];
              });
            }
          } else {
            // 单源变化检测
            hasChanged = deep ? !deepEqual(currentValue, oldValue) : currentValue !== oldValue;
          }

          // 如果有变化，执行回调
          if (hasChanged) {
              const prevOldValue = oldValue; // 保存回调前的旧值
              
              // 多源时重新获取值，确保获取的是最新值
              if (isMultiSource) {
                currentValue = getter();
              }
              
              // 处理响应式对象的原始值（避免深度克隆代理对象）
              const valueToClone = (currentValue && typeof currentValue === 'object' && (currentValue as any).__v_raw) 
                ? (currentValue as any).__v_raw 
                : currentValue;
              
              // 更新旧值：深度模式下克隆值避免引用问题，浅模式下直接赋值
              oldValue = deep ? deepClone(valueToClone) : currentValue;
              
              // 执行用户回调
              callback(currentValue, prevOldValue);
          }
      } else {
          // 首次运行：初始化旧值
          const valueToClone = (currentValue && typeof currentValue === 'object' && (currentValue as any).__v_raw) 
            ? (currentValue as any).__v_raw 
            : currentValue;
          oldValue = deep ? deepClone(valueToClone) : currentValue;
          initialized = true; // 标记已初始化
          
          // 如果设置了immediate选项，立即执行回调
          if (immediate) {
              callback(currentValue, undefined);
          }
      }
    };
    
    // 执行任务函数
    job();
  }); 

  // 返回停止监听的函数句柄
  return stopEffect;
}