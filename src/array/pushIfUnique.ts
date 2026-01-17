/**
 * 向数组添加唯一元素
 * 
 * @description 将指定的值添加到数组中，但仅当该值不在数组中时才添加。
 * 如果值已经存在于数组中，则不执行任何操作。此函数会直接修改原数组。
 * 
 * @template T - 数组元素和值的类型
 * @param arr - 目标数组，将被直接修改
 * @param value - 要添加的值
 * @returns 没有返回值，直接修改原数组
 * 
 * @remarks
 * 实现原理：
 * 1. 使用Array.prototype.includes()方法检查值是否已存在于数组中
 * 2. 如果值不存在，使用Array.prototype.push()方法将其添加到数组末尾
 * 
 * @example
 * // 向数组添加唯一元素
 * const arr = [1, 2, 3];
 * pushIfUnique(arr, 3); // 数组不变，仍为[1, 2, 3]
 * pushIfUnique(arr, 4); // 数组变为[1, 2, 3, 4]
 * 
 * @example
 * // 处理对象引用
 * const obj = { id: 1 };
 * const arr2 = [obj];
 * pushIfUnique(arr2, obj); // 数组不变，因为obj已经在数组中
 * pushIfUnique(arr2, { id: 1 }); // 添加新对象，因为这是不同的引用
 * 
 * @note
 * 注意：
 * 1. 此函数直接修改原数组，不返回新数组
 * 2. 使用严格相等（===）比较元素，对于对象只比较引用，不比较内容
 * 3. 对于NaN，includes方法可以正确检测（与其他方法如indexOf不同）
 * 4. 此函数具有O(n)的时间复杂度，因为includes需要遍历数组
 * 
 * @see {@link https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/includes Array.includes()}
 * @see {@link https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/push Array.push()}
 */
export function pushIfUnique<T>(arr: T[], value: T): void {
  // 检查数组中是否已存在该值
  if (!arr.includes(value)) {
    // 如果值不存在，将其添加到数组末尾
    arr.push(value);
  }
  // 如果值已存在，则不执行任何操作
}
