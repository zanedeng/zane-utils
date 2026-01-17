type PropertyName = string | number | symbol
type NotVoid = unknown
type PartialShallow<T> = {
  [P in keyof T]?: T[P] extends object ? object : T[P]
}
type IterateeShorthand<T> =
  | PropertyName
  | [PropertyName, any]
  | PartialShallow<T>
type ValueIteratee<T> = ((value: T) => NotVoid) | IterateeShorthand<T>
type List<T> = ArrayLike<T>

/**
 * 根据迭代函数去重数组中的元素。
 *
 * 此函数根据提供的迭代函数(或属性名)对数组中的元素进行去重处理。
 * 迭代函数用于生成每个元素的唯一标识，只有当标识相同时才认为元素重复。
 * 支持处理数组、null或undefined输入，返回一个新的去重后的数组。
 *
 * @template T - 数组中元素的类型。
 * @param {List<T> | null | undefined} array - 需要去重的数组或类似数组的对象，也可以是null或undefined。
 * @param {ValueIteratee<T>} iteratee - 用于生成每个元素唯一标识的迭代函数或属性名。
 *   可以是：
 *   - 属性名（字符串或数字或Symbol），直接提取元素的该属性值作为标识。
 *   - 一个包含属性名和额外参数的元组，用于调用元素上的方法或计算属性值。
 *   - 一个部分浅拷贝的对象，其中的属性对应元素上的属性名及其迭代函数。
 *   - 一个直接处理元素值的函数，返回值作为标识。
 * @returns {T[]} - 去重后的元素数组。
 *
 * @example
 * const numbers = [1, 2, 2, 3];
 * console.log(uniqBy(numbers, x => x)); // 输出: [1, 2, 3]

 * const objects = [{ id: 1 }, { id: 1 }, { id: 2 }];
 * console.log(uniqBy(objects, 'id')); // 输出: [{ id: 1 }, { id: 2 }]
 *
 * // 使用迭代函数和额外参数的示例
 * const users = [{ name: 'Alice', age: 30 }, { name: 'Bob', age: 25 }];
 * console.log(uniqBy(users, ['name', ' '])); // 输出: [{ name: 'Alice', age: 30 }]
 *
 * // 当输入为null或undefined时，直接返回空数组
 * console.log(uniqBy(null, x => x)); // 输出: []
 */
export function uniqBy<T>(
  array: List<T> | null | undefined,
  iteratee: ValueIteratee<T>
): T[] {
  // 处理空输入
  if (array == null) {
    return [];
  }

  // 将迭代函数转换为实际的处理函数
  const iterateeFunc = createIteratee(iteratee);
  
  // 使用Map来存储已出现过的键和对应的元素
  const seen = new Map<NotVoid, T>();
  const result: T[] = [];
  
  // 遍历数组中的每个元素
  for (let i = 0; i < array.length; i++) {
    const value = array[i];
    const computed = iterateeFunc(value);
    
    // 如果该键值尚未出现过，则将元素添加到结果数组中
    if (!seen.has(computed)) {
      seen.set(computed, value);
      result.push(value);
    }
  }
  
  return result;
}

/**
 * 将ValueIteratee转换为实际的处理函数
 * 
 * @param iteratee - 用户传入的迭代器，可以是多种形式
 * @returns 用于计算元素标识的函数
 */
function createIteratee<T>(iteratee: ValueIteratee<T>): (value: T) => NotVoid {
  // 如果iteratee是一个函数，直接返回
  if (typeof iteratee === 'function') {
    return iteratee as (value: T) => NotVoid;
  }
  
  // 如果iteratee是字符串、数字或Symbol，将其视为属性名
  if (typeof iteratee === 'string' || typeof iteratee === 'number' || typeof iteratee === 'symbol') {
    return (value: T) => (value as any)[iteratee];
  }
  
  // 如果iteratee是元组形式 [PropertyName, any]
  if (Array.isArray(iteratee)) {
    const [propertyName, defaultValue] = iteratee;
    return (value: T) => {
      const propertyValue = (value as any)[propertyName];
      return propertyValue !== undefined ? propertyValue : defaultValue;
    };
  }
  
  // 如果iteratee是一个对象（PartialShallow<T>）
  // 创建一个函数，返回一个由对象属性值组成的字符串作为标识
  return (value: T) => {
    const iterateeObj = iteratee as PartialShallow<T>;
    const keys = Object.keys(iterateeObj) as Array<keyof T>;
    
    // 如果对象为空，返回一个空字符串作为标识
    if (keys.length === 0) {
      return '';
    }
    
    // 根据iteratee对象中定义的属性，构建一个字符串标识
    return keys
      .map(key => {
        const iterateeValue = iterateeObj[key];
        const valueForKey = (value as any)[key];
        
        // 如果iterateeValue是函数，则使用该函数处理元素对应的值
        if (typeof iterateeValue === 'function') {
          return String(iterateeValue(valueForKey));
        }
        
        // 否则，直接使用元素的值
        return String(valueForKey);
      })
      .join('|');
  };
}