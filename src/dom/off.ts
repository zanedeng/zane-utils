/**
 * 通用事件解绑函数
 * 移除指定DOM元素、Document或Window对象的事件监听器
 * 
 * @param {Element|HTMLElement|Document|Window} element - 要解绑事件的目标元素或对象
 * @param {string} event - 要移除的事件名称（需与绑定时的名称一致）
 * @param {EventListenerOrEventListenerObject} handler - 要移除的事件处理函数或事件监听器对象（需与绑定时为同一引用）
 * @returns {void}
 * 
 * @example
 * // 移除按钮的点击事件监听器
 * off(document.getElementById('myButton'), 'click', handleClick)
 * 
 * @example
 * // 移除window的滚动事件监听器
 * off(window, 'scroll', handleScroll)
 */
export function off(
  element: Element | HTMLElement | Document | Window,
  event: string,
  handler: EventListenerOrEventListenerObject
): void {
  // 参数校验：确保所有必要参数都存在
  // 这是防御性编程，防止因参数为空导致的运行时错误
  if (element && event && handler) {
    // 移除事件监听器
    // 第三个参数为false表示移除在事件冒泡阶段注册的处理程序
    // 注意：handler必须与addEventListener时使用的函数引用相同
    element.removeEventListener(event, handler, false)
  }
}