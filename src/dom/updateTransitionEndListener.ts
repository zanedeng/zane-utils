/**
 * 更新元素上的transitionend事件监听器，支持添加或移除操作
 * 
 * 此函数用于统一管理CSS过渡结束事件的监听，处理浏览器兼容性问题。
 * 由于不同浏览器对transitionend事件的支持不同，函数会同时处理标准事件
 * 和webkit前缀事件，确保在所有浏览器中都能正常工作。
 * 
 * @category DOM
 * @since 1.0.0
 * 
 * @example
 * // 添加transitionend监听器
 * updateTransitionEndListener(element, 'add', (event) => {
 *   console.log('过渡结束:', event.propertyName);
 * });
 * 
 * @example
 * // 移除transitionend监听器
 * updateTransitionEndListener(element, 'remove', handler);
 * 
 * @param {HTMLDivElement} box - 需要操作的目标DOM元素
 * @param {'add' | 'remove'} action - 操作类型：'add'添加监听器，'remove'移除监听器
 * @param {(event: TransitionEvent) => void} listener - 过渡结束事件的回调函数
 * @returns {void}
 */
export function updateTransitionEndListener(
  box: HTMLDivElement,
  action: 'add' | 'remove',
  listener: (event: TransitionEvent) => void,
): void {
  // 只有传入有效的监听器函数时才执行操作
  if (listener) {
    // 根据action参数决定使用addEventListener还是removeEventListener
    // 使用类型断言确保类型安全
    const method = `${action}EventListener` as
      | 'addEventListener'
      | 'removeEventListener';

    // 处理浏览器兼容性：同时监听标准事件和webkit前缀事件
    // 有些浏览器支持标准的'transition'属性，但只触发'webkitTransitionEnd'事件
    ['transitionend', 'webkitTransitionEnd'].forEach((event) => {
      // 为元素添加或移除事件监听器
      // 使用类型断言将listener转换为EventListener类型
      box[method](event, listener as EventListener);
    });
  }
}