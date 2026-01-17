/**
 * 获取元素相对于视口的位置和尺寸信息
 * 
 * 此函数用于安全地获取元素的边界矩形信息。如果元素不存在或不支持 `getBoundingClientRect` 方法，
 * 函数会返回 0 作为安全值，避免在链式调用或计算中出现错误。
 * 
 * 返回的 DOMRect 对象包含以下属性：
 * - x: 元素左边缘相对于视口的 X 坐标
 * - y: 元素上边缘相对于视口的 Y 坐标
 * - width: 元素的宽度（包含 padding 和 border）
 * - height: 元素的高度（包含 padding 和 border）
 * - top: 元素上边缘相对于视口的 Y 坐标（与 y 相同）
 * - right: 元素右边缘相对于视口的 X 坐标
 * - bottom: 元素下边缘相对于视口的 Y 坐标
 * - left: 元素左边缘相对于视口的 X 坐标（与 x 相同）
 * 
 * 注意：此函数返回的是相对于视口（viewport）的位置，会随着页面滚动而改变。
 * 如果需要相对于文档的位置，需要加上 window.scrollX 和 window.scrollY。
 * 
 * @category DOM
 * @since 1.0.0
 * 
 * @example
 * // 获取元素的位置和尺寸
 * const element = document.getElementById('myElement');
 * const rect = getBoundingClientRect(element);
 * 
 * if (rect !== 0) {
 *   console.log('元素位置:', rect.x, rect.y);
 *   console.log('元素尺寸:', rect.width, rect.height);
 * }
 * 
 * @example
 * // 安全地处理可能不存在的元素
 * const rect = getBoundingClientRect(document.querySelector('.non-existent'));
 * console.log(rect); // 0
 * 
 * @example
 * // 计算元素是否在视口内
 * function isElementInViewport(element: Element): boolean {
 *   const rect = getBoundingClientRect(element);
 *   if (rect === 0) return false;
 *   
 *   return (
 *     rect.top >= 0 &&
 *     rect.left >= 0 &&
 *     rect.bottom <= window.innerHeight &&
 *     rect.right <= window.innerWidth
 *   );
 * }
 * 
 * @param {Element} element - 需要获取边界矩形的 DOM 元素
 * @returns {DOMRect | number} 元素的边界矩形信息，如果元素无效则返回 0
 * 
 * @see DOMRect - DOM 矩形对象接口
 * @see getClientRects - 获取元素内所有矩形的函数
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Element/getBoundingClientRect
 */
export function getBoundingClientRect(element: Element): DOMRect | number {
  // 安全检查：确保元素存在且支持 getBoundingClientRect 方法
  // 避免在 null 或自定义对象上调用方法导致运行时错误
  if (!element || !element.getBoundingClientRect) {
    return 0
  }
  
  // 调用原生的 getBoundingClientRect 方法获取精确的边界矩形
  // 这个方法是浏览器提供的高性能 API，返回的是实时的矩形信息
  return element.getBoundingClientRect()
}