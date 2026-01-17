/**
 * 检查元素是否包含指定的 CSS 类名
 * 
 * 此函数用于检查指定的 DOM 元素是否包含给定的 CSS 类名。它支持浏览器兼容性，
 * 如果浏览器支持 classList API 则使用 classList.contains() 方法，
 * 否则回退到使用 className 字符串进行匹配。
 * 
 * 注意：此函数要求传入的类名字符串不能包含空格。如果传入的类名包含空格，
 * 会抛出错误，因为一个类名本身不应该包含空格（空格用于分隔多个类名）。
 * 
 * @category DOM
 * @since 1.0.0
 * 
 * @example
 * // 检查元素是否包含某个类名
 * const element = document.getElementById('myElement');
 * if (hasClass(element, 'active')) {
 *   console.log('元素有 active 类名');
 * }
 * 
 * @example
 * // 条件性添加类名
 * if (!hasClass(element, 'hidden')) {
 *   addClass(element, 'visible');
 * }
 * 
 * @example
 * // 错误示例：类名包含空格会抛出错误
 * // hasClass(element, 'btn primary'); // 抛出错误：className should not contain space.
 * 
 * @param {Element} el - 要检查的 DOM 元素
 * @param {string} cls - 要检查的类名字符串，不能包含空格
 * @returns {boolean} 如果元素包含该类名则返回 true，否则返回 false
 * @throws {Error} 如果类名字符串包含空格则抛出错误
 * 
 * @see addClass - 添加类名的函数
 * @see removeClass - 移除类名的函数
 * @see toggleClass - 切换类名的函数
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Element/classList
 */
export function hasClass(el: Element, cls: string) {
  // 1. 安全检查：如果元素或类名不存在，直接返回 false
  if (!el || !cls) return false
  
  // 2. 检查类名是否包含空格，如果包含则抛出错误
  // 类名本身不应该包含空格，空格用于分隔多个类名
  if (cls.indexOf(' ') !== -1)
    throw new Error('className should not contain space.') // 类名不应包含空格，若包含则抛出错误

  // 3. 若浏览器支持 classList API，使用更现代的方法
  if (el.classList) {
    return el.classList.contains(cls) // 使用 contains 方法检查类名是否存在
  } else {
    // 4. 对于不支持 classList 的浏览器，使用 className 字符串进行匹配
    // 在类名前后添加空格，确保精确匹配整个类名（避免部分匹配）
    const className = ` ${el.className} ` // 在类名前后添加空格便于精确匹配
    return className.indexOf(` ${cls} `) > -1 // 查找类名是否存在
  }
}