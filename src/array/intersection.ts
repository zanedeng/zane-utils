type List<T> = ArrayLike<T>

/**
 * 计算传入的多个数组（或 null、undefined）的交集，并返回一个新的数组包含所有交集元素。
 *
 * @description 使用 Set 数据结构优化查找性能，计算多个数组的共同元素。
 * 时间复杂度为 O(n)，其中 n 是所有数组的总元素数量。
 *
 * @template T 泛型类型，允许函数处理任何类型的数组元素。
 * @param {...Array<List<T>|null|undefined>} arrays 变长参数，接受一个或多个数组，也可以是 null 或 undefined，这些将被忽略。
 * @returns {T[]} 返回一个新的数组，包含传入数组的交集元素。
 *
 * @example
 * intersection([1, 2, 3], [2, 3, 4]); // returns [2, 3]
 * intersection([1, 2], null, [2, 3]); // returns [2]
 * intersection([{id: 1}, {id: 2}], [{id: 1}, {id: 3}]); // returns [{id: 1}]
 */
export function intersection<T>(
  ...arrays: Array<List<T> | null | undefined>
): T[] {
  // 过滤掉 null 或 undefined 的数组，只保留有效的数组
  const validArrays = arrays.filter(arr => arr != null);
  
  // 如果没有有效的数组，返回空数组
  if (validArrays.length === 0) {
    return [];
  }
  
  // 将每个数组转换为 Set 以提高查找性能
  // Set 提供了 O(1) 时间复杂度的查找操作
  const arraySets = validArrays.map(arr => {
    const set = new Set<T>();
    // 遍历数组的每个元素并添加到 Set 中
    // Set 会自动去重，但这对交集计算没有影响
    for (let i = 0; i < arr.length; i++) {
      set.add(arr[i]);
    }
    return set;
  });
  
  // 使用第一个数组作为基准
  const firstSet = arraySets[0];
  const result: T[] = [];
  
  // 遍历第一个 Set 中的元素
  // 使用 Set 的 forEach 方法遍历每个元素
  firstSet.forEach(element => {
    // 检查元素是否存在于所有其他 Set 中
    let existsInAll = true;
    // 从第二个 Set 开始检查（索引 1）
    for (let i = 1; i < arraySets.length; i++) {
      // 如果当前 Set 不包含该元素，则它不是交集的一部分
      if (!arraySets[i].has(element)) {
        existsInAll = false;
        break; // 提前退出内层循环，因为已经知道不在交集中
      }
    }
    
    // 如果元素存在于所有 Set 中，添加到结果数组
    if (existsInAll) {
      result.push(element);
    }
  });
  
  return result;
}