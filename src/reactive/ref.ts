import { isRefSymbol } from './constants';
import { Ref } from './types';
import { track, trigger } from './watchEffect';

/**
 * 创建一个响应式引用对象
 * 
 * @overload
 * @description 创建一个包含初始值的ref对象
 * @template T - 引用值的类型
 * @param value - 要包装在ref中的值
 * @returns 包含该值的ref对象
 */
export function ref<T>(value: T): Ref<T>;

/**
 * @overload
 * @description 创建一个空ref对象（值将为undefined）
 * @template T - 引用值的类型，默认为undefined
 * @returns 值为undefined的ref对象
 */
export function ref<T = undefined>(): Ref<T | undefined>;

/**
 * 创建响应式引用对象的实现
 * 
 * @description ref对象具有单个.value属性。访问和修改.value属性时会被追踪响应式。
 * 如果传入对象作为初始值，该对象本身不会被深度响应式化，只有对.value的赋值会被追踪。
 * 
 * @template T - 引用值的类型
 * @param value - 要包装在ref中的值，可选
 * @returns 包含该值的ref对象
 * 
 * @remarks
 * ref与reactive的主要区别：
 * 1. ref用于包装基本类型值，使其具备响应式能力
 * 2. ref的.value属性访问和修改会被追踪
 * 3. ref可以重新赋值为全新的值，而reactive不能替换整个对象
 * 
 * @example
 * // 创建包含值的ref
 * const count = ref(0);
 * console.log(count.value); // 0
 * 
 * @example
 * // 创建空ref
 * const emptyRef = ref();
 * console.log(emptyRef.value); // undefined
 */
export function ref<T>(value?: T): Ref<T | undefined> {
  return createRef(value);
}

/**
 * 内部工厂函数，用于创建ref对象
 * 
 * @description 实际的ref创建逻辑，处理重复包装检测和响应式追踪
 * @template T - 引用值的类型
 * @param rawValue - 原始值
 * @returns 返回创建的ref对象
 */
function createRef<T>(rawValue: T): Ref<T> {
  // 避免重复包装：如果值已经是ref，直接返回
  if (isRef(rawValue)) {
    return rawValue as Ref<T>;
  }

  // 存储内部值
  let _value = rawValue;

  // 创建ref对象，在.value属性上定义getter/setter
  const r = {
    [isRefSymbol]: true, // 使用symbol标记为ref
    /**
     * value属性的getter
     * 
     * @description 访问.value时追踪依赖
     * @returns 返回内部存储的值
     */
    get value(): T {
      // 当访问.value时追踪依赖
      // `r`（ref对象本身）是追踪的目标
      track(r, 'value');
      return _value;
    },
    /**
     * value属性的setter
     * 
     * @description 设置新值时触发更新，仅当值实际变化时才更新
     * @param newValue - 要设置的新值
     */
    set value(newValue: T) {
      // 仅当值实际发生变化时才更新和触发
      // 使用严格相等（===）比较，对于对象检查引用相等
      if (_value !== newValue) {
        _value = newValue;
        // 当.value被赋予新值时触发相关副作用
        // `r`（ref对象本身）是触发的目标
        trigger(r, 'value');
      }
    },
  } as Ref<T>; // 类型断言确保对象符合Ref接口

  return r;
}

/**
 * 检查一个值是否是ref对象
 * 
 * @description 通过检查内部symbol的存在来判断是否为ref
 * @template T - 引用值的类型
 * @param r - 要检查的值
 * @returns 如果是ref则返回true，否则返回false
 * 
 * @example
 * const myRef = ref(0);
 * const plainObj = { value: 0 };
 * 
 * console.log(isRef(myRef)); // true
 * console.log(isRef(plainObj)); // false
 */
export function isRef<T>(r: any): r is Ref<T> {
  // 检查内部symbol是否存在
  return !!(r && r[isRefSymbol]);
}

/**
 * 解包ref值
 * 
 * @description 如果参数是ref，则返回其内部值；否则返回参数本身。
 * 这是`isRef(val) ? val.value : val`的语法糖。
 * 
 * @template T - 值的类型
 * @param refValue - 要解包的值
 * @returns 如果是ref则返回其内部值，否则返回参数本身
 * 
 * @example
 * const myRef = ref(5);
 * const plainValue = 10;
 * 
 * console.log(unref(myRef)); // 5
 * console.log(unref(plainValue)); // 10
 */
export function unref<T>(refValue: T | Ref<T>): T {
  return isRef(refValue) ? refValue.value : refValue;
}

/**
 * 将对象的属性转换为响应式ref
 * 
 * @description 当你想要解构响应式对象但又想保持响应性时，这个函数非常有用。
 * 返回的对象具有相同的属性，每个属性都是连接到原始对象相应属性的ref。
 * 
 * @template T - 源对象的类型
 * @param object - 要转换为refs的响应式对象
 * @returns 一个新对象，其每个属性都是连接到原始对象相应属性的ref
 * 
 * @remarks
 * 使用场景：
 * 1. 解构响应式对象时保持响应性
 * 2. 将reactive对象的属性传递给期望ref参数的函数
 * 
 * @example
 * const state = reactive({ x: 0, y: 0 });
 * const { x, y } = toRefs(state);
 * // x和y现在是ref，修改它们会更新原始state
 */
export function toRefs<T extends object>(object: T): { [K in keyof T]: Ref<T[K]> } {
  const result: any = {};

  // 遍历对象的所有可枚举属性，为每个属性创建ref
  for (const key in object) {
    result[key] = toRef(object, key);
  }

  return result;
}

/**
 * 创建一个连接到对象属性的ref
 * 
 * @description 创建的ref会连接到源对象的指定属性，读取和修改该ref会操作源对象的对应属性。
 * 
 * @template T - 源对象的类型
 * @template K - 属性键的类型
 * @param object - 源对象
 * @param key - 属性键
 * @returns 连接到对象属性的ref
 * 
 * @example
 * const state = reactive({ count: 0 });
 * const countRef = toRef(state, 'count');
 * 
 * console.log(countRef.value); // 0
 * countRef.value = 1;
 * console.log(state.count); // 1
 */
export function toRef<T extends object, K extends keyof T>(object: T, key: K): Ref<T[K]> {
  return {
    [isRefSymbol]: true, // 标记为ref
    /**
     * value属性的getter
     * 
     * @description 读取时追踪依赖并返回对象属性值
     * @returns 对象属性的当前值
     */
    get value() {
      track(this, 'value'); // 追踪ref本身的依赖
      return object[key];
    },
    /**
     * value属性的setter
     * 
     * @description 设置时直接修改对象属性
     * @param newVal - 要设置的新值
     */
    set value(newVal) {
      object[key] = newVal; // 直接设置对象属性
    }
  } as Ref<T[K]>;
}

/**
 * 手动触发ref的更新
 * 
 * @description 强制触发与指定ref相关的所有副作用。这在某些特殊情况下需要手动触发更新时非常有用。
 * 
 * @param ref - 要触发的ref对象
 * 
 * @example
 * const count = ref(0);
 * 
 * watchEffect(() => {
 *   console.log('count changed:', count.value);
 * });
 * 
 * // 手动触发更新
 * triggerRef(count);
 */
export function triggerRef(ref: Ref<any>): void {
  trigger(ref, 'value');
}