/**
 * 最大缓存大小常量
 * 限制每个根对象的路径缓存数量，防止内存无限制增长
 */
const MAX_CACHE_SIZE = 1000;

/**
 * 路径字符串缓存的最大容量
 * 限制路径解析缓存的大小，防止内存泄漏
 */
const MAX_PATH_CACHE_SIZE = 1000;

/**
 * 路径遍历缓存 - WeakMap 结构
 *
 * 结构: object -> Map<string, any>
 * - 键: 根对象 (使用WeakMap，当根对象被垃圾回收时，缓存自动清理)
 * - 值: Map<string, any>，存储路径字符串到对应值的映射
 *
 * 用途: 缓存对象属性路径访问的结果，避免重复计算深层属性访问
 */
export const pathCache = new WeakMap<object, Map<string, any>>();

/**
 * 路径缓存大小跟踪器
 *
 * 结构: object -> number
 * - 键: 根对象
 * - 值: 该根对象对应的路径缓存数量
 *
 * 用途: 跟踪每个根对象的缓存条目数量，用于LRU清理
 */
const pathCacheSize = new WeakMap<object, number>();

/**
 * 路径字符串拼接缓存
 *
 * 结构: Map<string, any[]>
 * - 键: 路径字符串 (如 'a.b.c')
 * - 值: 路径分割后的数组 (如 ['a', 'b', 'c'])
 *
 * 用途: 缓存路径字符串的解析结果，避免重复解析相同路径
 */
export const pathConcatCache = new Map<string, any[]>();

/**
 * 从路径拼接缓存中获取路径分割结果
 *
 * 此函数实现了一个简化的LRU（最近最少使用）策略：
 * 当访问一个缓存条目时，先删除再重新插入，使其成为最新的条目
 *
 * @param {string} path - 要查找的路径字符串，例如 'a.b.c'
 * @returns {any[] | undefined} 如果缓存中存在，返回分割后的路径数组；否则返回undefined
 *
 * @example
 * // 缓存命中，返回分割后的数组
 * getPathConcat('a.b.c'); // ['a', 'b', 'c']
 *
 * @example
 * // 缓存未命中，返回undefined
 * getPathConcat('new.path'); // undefined
 */
export function getPathConcat(path: string): any[] | undefined {
  // 尝试从缓存中获取路径分割结果
  const result = pathConcatCache.get(path);

  // 如果找到结果，更新其在缓存中的位置（模拟LRU）
  if (result !== undefined) {
    // 先删除旧条目，再重新插入，使其成为最近使用的条目
    pathConcatCache.delete(path);
    pathConcatCache.set(path, result);
  }

  return result;
}

/**
 * 将路径分割结果设置到路径拼接缓存中
 *
 * 如果缓存已存在该路径，先删除再插入以确保最近使用
 * 设置后检查并清理缓存大小
 *
 * @param {string} path - 要缓存的路径字符串，例如 'a.b.c'
 * @param {any[]} value - 对应的路径分割数组，例如 ['a', 'b', 'c']
 *
 * @example
 * // 设置新的路径缓存
 * setPathConcat('a.b.c', ['a', 'b', 'c']);
 *
 * @example
 * // 更新已存在的路径缓存
 * setPathConcat('a.b.c', ['a', 'b', 'c', 'd']); // 更新为新的分割结果
 */
export function setPathConcat(path: string, value: any[]): void {
  // 如果路径已存在缓存中，先删除旧条目
  // 确保新条目被添加到最后（成为最近使用的）
  if (pathConcatCache.has(path)) {
    pathConcatCache.delete(path);
  }

  // 设置新的缓存条目
  pathConcatCache.set(path, value);

  // 检查并清理缓存，确保不超过最大容量
  cleanupPathConcatCache();
}

/**
 * 从对象路径缓存中获取路径对应的值
 *
 * 从指定根对象的缓存中查找路径键对应的值，并更新其在缓存中的位置（模拟LRU）
 *
 * @param {object} root - 根对象，缓存的键
 * @param {string} pathKey - 路径键，表示从根对象到目标属性的路径
 * @returns {any | undefined} 如果找到缓存值则返回，否则返回undefined
 *
 * @example
 * const obj = { a: { b: { c: 42 } } };
 * // 假设已经缓存了 'a.b.c' 路径对应的值
 * getFromPathCache(obj, 'a.b.c'); // 42
 */
export function getFromPathCache(
  root: object,
  pathKey: string
): any | undefined {
  // 获取根对象对应的缓存Map
  const cache = pathCache.get(root);

  // 如果没有缓存，直接返回undefined
  if (!cache) return undefined;

  // 从缓存中获取路径对应的值
  const result = cache.get(pathKey);

  // 如果找到结果，更新其在缓存中的位置（模拟LRU）
  if (result !== undefined) {
    // 先删除再重新插入，使其成为最近使用的条目
    cache.delete(pathKey);
    cache.set(pathKey, result);
  }

  return result;
}

/**
 * 设置对象路径缓存的值
 *
 * 将路径-值对设置到根对象的缓存中，并更新缓存大小
 * 如果缓存已存在该路径，先删除旧条目再插入
 * 设置后检查并清理缓存大小
 *
 * @param {object} root - 根对象，缓存的键
 * @param {string} pathKey - 路径键，表示从根对象到目标属性的路径
 * @param {any} value - 要缓存的值
 *
 * @example
 * const obj = { a: { b: { c: 42 } } };
 * // 设置路径缓存
 * setInPathCache(obj, 'a.b.c', 42);
 */
export function setInPathCache(
  root: object,
  pathKey: string,
  value: any
): void {
  // 如果根对象还没有缓存Map，创建一个并初始化大小计数器
  if (!pathCache.has(root)) {
    pathCache.set(root, new Map());
    pathCacheSize.set(root, 0);
  }

  // 获取根对象的缓存Map
  const cache = pathCache.get(root)!;

  // 调整缓存大小计数器
  // 只有当键是新的时才增加大小（如果是更新则不增加）
  if (!cache.has(pathKey)) {
    // 新条目，增加计数器
    pathCacheSize.set(root, pathCacheSize.get(root)! + 1);
  } else {
    // 已存在条目，先删除旧条目（在添加新条目前删除）
    // 这样新条目会被添加到Map的末尾
    cache.delete(pathKey);
  }

  // 设置新的缓存条目
  cache.set(pathKey, value);

  // 检查并清理缓存，确保不超过最大容量
  cleanupPathCache(root);
}

/**
 * 清理路径拼接缓存
 *
 * 当缓存大小超过限制时，移除最旧的条目（近似LRU算法）
 * 由于Map保持插入顺序，最早插入的条目是最旧的
 *
 * 清理策略：移除最旧的20%条目
 */
function cleanupPathConcatCache(): void {
  // 如果缓存大小超过限制，进行清理
  if (pathConcatCache.size > MAX_PATH_CACHE_SIZE) {
    // 计算需要移除的条目数量（最大容量的20%）
    const entriesToRemove = Math.floor(MAX_PATH_CACHE_SIZE * 0.2);
    let count = 0;

    // Map.keys()返回的迭代器按插入顺序迭代，最早插入的条目最先出现
    for (const key of pathConcatCache.keys()) {
      // 移除最旧的条目，直到达到需要移除的数量
      if (count >= entriesToRemove) break;

      pathConcatCache.delete(key);
      count++;
    }
  }
}

/**
 * 清理指定根对象的路径缓存
 *
 * 当某个根对象的缓存大小超过限制时，移除最旧的条目
 * 同时更新缓存大小计数器
 *
 * @param {object} root - 需要清理缓存的根对象
 */
function cleanupPathCache(root: object): void {
  // 获取根对象的缓存Map
  const cache = pathCache.get(root);

  // 如果缓存存在且大小超过限制，进行清理
  if (cache && pathCacheSize.get(root)! > MAX_CACHE_SIZE) {
    // 计算需要移除的条目数量（最大容量的20%）
    const entriesToRemove = Math.floor(MAX_CACHE_SIZE * 0.2);
    let count = 0;

    // 按插入顺序迭代，移除最旧的条目
    for (const key of cache.keys()) {
      if (count >= entriesToRemove) break;

      cache.delete(key);
      count++;
    }

    // 更新缓存大小计数器
    pathCacheSize.set(root, MAX_CACHE_SIZE - entriesToRemove);
  }
}
