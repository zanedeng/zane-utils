/**
 * FromPairs函数的配置选项
 */
export interface FromPairsOptions {
  /**
   * 键转换函数
   * @description 用于对键进行转换的函数，可以在将键添加到结果对象之前对其进行处理
   */
  keyTransformer?: (key: PropertyKey) => PropertyKey;

  /**
   * 是否跳过 null 或 undefined 的值
   * @description 当设置为true时，会跳过值为null的键值对
   */
  skipNullish?: boolean;

  /**
   * 值转换函数
   * @description 用于对值进行转换的函数，可以在将值添加到结果对象之前对其进行处理
   */
  valueTransformer?: <T>(value: T) => T;
}

/**
 * 检查一个值是否为可迭代的元组
 * 
 * @description 辅助函数，用于检查一个值是否实现了Symbol.iterator，从而可以判断是否为可迭代对象
 * @param value - 要检查的值
 * @returns 如果是可迭代对象则返回true，否则返回false
 * 
 * @remarks
 * 这个函数主要用于处理不同类型的输入，支持Array和Iterable两种格式的元组
 */
// 辅助函数：检查是否为可迭代的元组
function isIterableTuple(value: any): value is Iterable<unknown> {
  return value !== null && typeof value[Symbol.iterator] === 'function';
}

/**
 * 增强版的 fromPairs 函数
 * 
 * @description 将键值对数组转换为对象。支持多种输入格式（数组、可迭代对象）和灵活的配置选项，
 * 包括键值转换、跳过null值等。
 * 
 * @template T - 值的类型
 * @param pairs - 键值对，可以是数组、可迭代对象，或者null/undefined
 * @param options - 配置选项，控制转换行为
 * @returns 转换后的对象
 * 
 * @remarks
 * 函数特性：
 * 1. 支持数组和可迭代对象两种输入格式
 * 2. 可以处理null/undefined输入，返回空对象
 * 3. 支持键和值的自定义转换
 * 4. 支持跳过null/undefined值
 * 5. 自动跳过无效的键值对
 * 
 * @example
 * // 基本用法
 * fromPairs([['a', 1], ['b', 2]]); // { a: 1, b: 2 }
 * 
 * @example
 * // 使用选项
 * fromPairs([['a', 1], ['b', null]], { skipNullish: true }); // { a: 1 }
 * 
 * @example
 * // 使用转换函数
 * fromPairs([['a', 1], ['b', 2]], {
 *   keyTransformer: (key) => key.toString().toUpperCase(),
 *   valueTransformer: (value) => value * 2
 * }); // { A: 2, B: 4 }
 * 
 * @example
 * // 处理可迭代对象
 * const map = new Map([['a', 1], ['b', 2]]);
 * fromPairs(map.entries()); // { a: 1, b: 2 }
 */
export function fromPairs<T = any>(
  pairs:
    | Array<[PropertyKey, T]>
    | Iterable<[PropertyKey, T]>
    | null
    | undefined,
  options: FromPairsOptions = {},
): Record<PropertyKey, T> {
  // 处理 null 或 undefined 输入，直接返回空对象
  if (pairs === null || pairs === undefined) {
    return {} as Record<PropertyKey, T>;
  }

  // 解构选项，设置默认值
  const { keyTransformer, skipNullish = false, valueTransformer } = options;

  // 初始化结果对象
  const result: Record<PropertyKey, T> = {};

  // 遍历输入的可迭代对象或数组
  // 处理可迭代对象
  for (const pair of pairs) {
    // 检查 pair 是否有效：存在且是数组或可迭代元组
    if (pair && (Array.isArray(pair) || isIterableTuple(pair))) {
      let [key, value] = pair as [PropertyKey, T];

      // 跳过 null 或 undefined 的值（根据skipNullish选项）
      if (skipNullish && value === null) {
        continue;
      }

      // 跳过无效的键（null键）
      if (key === null) {
        continue;
      }

      // 应用键转换函数（如果提供了）
      if (keyTransformer) {
        key = keyTransformer(key);
      }

      // 应用值转换函数（如果提供了）
      if (valueTransformer) {
        value = valueTransformer(value);
      }

      // 将处理后的键值对添加到结果对象中
      result[key] = value;
    }
  }

  return result;
}