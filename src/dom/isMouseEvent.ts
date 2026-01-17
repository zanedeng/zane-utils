import { isType } from "../is/isType";

/**
 * 检测值是否为鼠标事件（MouseEvent）对象
 * 
 * 此函数用于检查给定的值是否为 MouseEvent 类型的实例。
 * MouseEvent 是用户与鼠标（或其他指点设备）交互时产生的事件对象，
 * 包括 click、dblclick、mousedown、mouseup、mousemove 等事件。
 * 
 * 注意：此函数依赖于 `isType` 函数进行类型检测，检测的是内部类型字符串是否为 '[object MouseEvent]'。
 * 
 * @category DOM
 * @since 1.0.0
 * 
 * @example
 * // 在事件处理器中检测事件类型
 * document.addEventListener('click', (event) => {
 *   if (isMouseEvent(event)) {
 *     console.log('鼠标点击位置:', event.clientX, event.clientY);
 *     console.log('按下的按钮:', event.button);
 *   }
 * });
 * 
 * @example
 * // 检测事件对象类型
 * const event = new MouseEvent('click');
 * console.log(isMouseEvent(event)); // true
 * 
 * @example
 * // 检测非鼠标事件
 * const keyboardEvent = new KeyboardEvent('keydown');
 * console.log(isMouseEvent(keyboardEvent)); // false
 * 
 * @param {unknown} value - 需要检测的值
 * @returns {value is MouseEvent} 如果值是 MouseEvent 对象则返回 true，否则返回 false
 * 
 * @see isType - 基础类型检测函数
 * @see isKeyboardEvent - 键盘事件检测函数（可选）
 * @see isTouchEvent - 触摸事件检测函数（可选）
 * @see MouseEvent - 鼠标事件接口
 * @see https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent
 */
export function isMouseEvent(value: unknown): value is MouseEvent {
  // 使用 isType 函数检测值的内部类型字符串是否为 '[object MouseEvent]'
  return isType(value, 'MouseEvent');
}