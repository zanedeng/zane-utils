/**
 * 通用事件绑定函数
 * 为指定的DOM元素、Document或Window对象添加事件监听器
 * 
 * @param {Element|HTMLElement|Document|Window} element - 要绑定事件的目标元素或对象
 * @param {string} event - 要监听的事件名称（如：'click', 'scroll', 'keydown'等）
 * @param {EventListenerOrEventListenerObject} handler - 事件处理函数或事件监听器对象
 * @returns {void}
 * 
 * @example
 * // 为按钮添加点击事件
 * on(document.getElementById('myButton'), 'click', handleClick)
 * 
 * @example
 * // 为window添加滚动事件
 * on(window, 'scroll', handleScroll)
 */
export function on(
  element: Element | HTMLElement | Document | Window,
  event: string,
  handler: EventListenerOrEventListenerObject
): void {
  // 参数校验：确保所有必要参数都存在
  // 这是防御性编程，防止因参数为空导致的运行时错误
  if (element && event && handler) {
    // 添加事件监听器
    // 第三个参数为false表示在事件冒泡阶段触发处理程序
    // 这是跨浏览器兼容的传统事件处理方式
    element.addEventListener(event, handler, false)
  }
}