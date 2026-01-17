/**
 * 获取或生成元素的唯一标识符 key，支持自定义选项
 * 
 * 此函数为 DOM 元素获取或生成一个唯一标识符 key。与基础版本相比，它支持自定义选项：
 * - 自定义属性名（避免与现有属性冲突）
 * - 自定义 key 前缀
 * - 自定义随机字符串长度
 * 
 * 这在需要更精细控制元素标识符生成的场景中非常有用，特别是在复杂的应用中，
 * 可能需要避免属性名冲突或生成特定格式的 key。
 * 
 * @category DOM
 * @since 1.1.0
 * 
 * @example
 * // 使用默认选项获取元素 key
 * const key1 = getElementKey(element);
 * console.log(key1); // 例如: "div-transition-7h3b9k2m5"
 * 
 * @example
 * // 使用自定义选项获取元素 key
 * const key2 = getElementKey(element, {
 *   prefix: 'component',
 *   length: 12,
 *   attribute: 'data-key'
 * });
 * console.log(key2); // 例如: "div-component-7h3b9k2m5abc"
 * 
 * @example
 * // 在列表中为每个元素生成唯一 key
 * document.querySelectorAll('.item').forEach(item => {
 *   const key = getElementKey(item as HTMLElement, { prefix: 'item' });
 *   // 使用 key 进行跟踪或更新
 * });
 * 
 * @param {HTMLElement} el - 需要获取或生成 key 的 DOM 元素
 * @param {Object} [options={}] - 生成 key 的配置选项
 * @param {string} [options.prefix='transition'] - key 的前缀，用于标识用途
 * @param {number} [options.length=9] - 随机字符串的长度
 * @param {string} [options.attribute='key'] - 用于存储 key 的属性名
 * @returns {string} 元素的唯一标识符 key
 * 
 * @see getElementKey - 基础版本的函数
 * @see setAttribute - 设置元素属性
 * @see getAttribute - 获取元素属性
 */
export function getElementKey(
  el: HTMLElement,
  options: {
    prefix?: string;
    length?: number;
    attribute?: string;
  } = {}
): string {
  // 解构配置选项，设置默认值
  const {
    prefix = 'transition',
    length = 9,
    attribute = 'key'
  } = options;
  
  // 1. 检查元素是否已有指定属性名的 key
  // 如果已有，直接返回现有值，避免重复生成
  const existingKey = el.getAttribute(attribute);
  if (existingKey) {
    return existingKey;
  }
  
  // 2. 生成新的唯一 key
  // 使用 Math.random 生成随机字符串，并确保长度符合要求
  // padEnd 用于确保字符串长度，如果生成的字符串不够长，用 '0' 填充
  const randomStr = Math.random()
    .toString(36)
    .slice(2, 2 + length)
    .padEnd(length, '0');
  
  // 3. 构建 key 字符串，格式: "标签名-前缀-随机字符串"
  // 标签名转换为小写，以保持一致性
  const key = `${el.tagName.toLowerCase()}-${prefix}-${randomStr}`;
  
  // 4. 将生成的 key 设置为元素的指定属性，以便后续使用
  el.setAttribute(attribute, key);
  
  // 5. 返回生成的 key
  return key;
}