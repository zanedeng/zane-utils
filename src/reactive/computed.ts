import { isComputedSymbol, isRefSymbol } from './constants';
import { ComputedGetter, ComputedRef, ComputedSetter, Ref, WatchEffectStopHandle, WritableComputedOptions, WritableComputedRef } from './types';
import { watchEffect, track, trigger } from './watchEffect';

/**
 * 创建一个计算属性引用
 * 
 * @overload
 * @description 通过getter函数创建只读计算属性
 * @param getter - 计算属性的getter函数
 * @returns 返回一个只读的计算属性引用
 */
export function computed<T>(getter: ComputedGetter<T>): ComputedRef<T>;

/**
 * @overload
 * @description 通过配置对象创建可读写计算属性
 * @param options - 包含get和set方法的配置对象
 * @returns 返回一个可读写的计算属性引用
 */
export function computed<T>(options: WritableComputedOptions<T>): WritableComputedRef<T>;

/**
 * 计算属性的实现函数
 * 
 * @description 通过懒执行的watchEffect和自定义调度器实现计算属性的缓存机制
 * @param getterOrOptions - 可以是getter函数或包含get/set的配置对象
 * @returns 返回计算属性引用，可能是只读或可写类型
 * 
 * @remarks
 * 实现原理：
 * 1. 使用懒执行的watchEffect来追踪依赖
 * 2. 通过_dirty标志位实现缓存
 * 3. 依赖变化时标记为脏数据，但不立即重新计算
 * 4. 访问value属性时才执行实际计算
 */
export function computed<T>(getterOrOptions: ComputedGetter<T> | WritableComputedOptions<T>): ComputedRef<T> | WritableComputedRef<T> {
  let getter: ComputedGetter<T>;
  let setter: ComputedSetter<T> | undefined;

  // 判断参数类型：如果是函数则是只读计算属性，否则是配置对象
  const isGetter = typeof getterOrOptions === 'function';
  if (isGetter) {
    getter = getterOrOptions;
  } else {
    getter = getterOrOptions.get;
    setter = getterOrOptions.set;
  }

  let _value: T; // 缓存的计算值
  let _dirty = true; // 脏数据标志，true表示需要重新计算
  let computedRef: ComputedRef<T> | WritableComputedRef<T>; // 计算属性引用，用于内部自引用

  // 创建一个懒执行的watchEffect
  // 调度器用于在依赖变化时标记脏数据并触发更新，但不立即重新计算
  const stopHandle: WatchEffectStopHandle = watchEffect(getter, {
    lazy: true, // 懒执行，不会立即运行getter
    scheduler: () => {
      // 如果当前不是脏数据状态，则标记为脏并触发依赖更新
      if (!_dirty) {
        _dirty = true;
        // 触发所有依赖此计算属性的副作用
        trigger(computedRef, 'value');
      }
    },
  });

  const effectRunner = stopHandle.effect;

  // 构建计算属性对象
  computedRef = {
    [isRefSymbol]: true, // 标识这是一个ref类型
    [isComputedSymbol]: true, // 标识这是一个计算属性

    /**
     * 计算属性的value getter
     * 
     * @description 获取计算属性的值，如果是脏数据则重新计算
     * @returns 返回计算后的值
     */
    get value(): T {
      // 追踪当前访问此计算属性的依赖
      track(computedRef, 'value');
      
      // 如果是脏数据，需要重新计算
      if (_dirty) {
        // 强制执行effectRunner以获取最新值
        // 这在多个副作用顺序执行时尤其重要，确保获取的是最新值
        _value = effectRunner.run();
        _dirty = false; // 计算完成后标记为干净数据
      }
      return _value;
    },

    /**
     * 计算属性的value setter
     * 
     * @description 设置计算属性的值，仅当提供了setter时可用
     * @param newValue - 要设置的新值
     */
    set value(newValue: T) {
       if (setter) {
           setter(newValue);
       } else {
           console.warn('computed value is read-only');
       }
    },

    // 暴露stop方法用于手动清理副作用
    stop: stopHandle
  };

  return computedRef;
}

/**
 * 检查一个对象是否是计算属性
 * 
 * @description 通过检查对象的isComputedSymbol标识来判断是否为计算属性
 * @param c - 要检查的对象
 * @returns 如果是计算属性则返回true，否则返回false
 */
export function isComputed<T>(c: any): c is ComputedRef<T> | WritableComputedRef<T> {
  return !!(c && c[isComputedSymbol]);
}