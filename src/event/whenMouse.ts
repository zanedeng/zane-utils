/**
 * 鼠标事件处理器类型
 * 接受PointerEvent参数并返回任意值的函数
 */
type WhenMouseHandler = (e: PointerEvent) => any;

/**
 * 创建一个鼠标事件过滤器函数
 * 返回一个包装函数，该函数只对鼠标指针类型的事件（pointerType === 'mouse'）执行原处理函数
 * 用于在支持多种输入设备（如触摸屏、手写笔）的现代浏览器中，专门处理鼠标事件
 * 
 * @type {WhenMouseHandler} - 类型别名：接受PointerEvent并返回任意值的函数
 * @param {WhenMouseHandler} handler - 原始事件处理函数，只在事件来自鼠标时被调用
 * @returns {WhenMouseHandler} 包装后的事件处理函数，会过滤非鼠标事件
 * 
 * @example
 * // 基本用法：只处理鼠标点击
 * const handleMouseClick = whenMouse((e) => {
 *   console.log('鼠标点击事件', e);
 * });
 * 
 * // 绑定到元素上
 * element.addEventListener('pointerdown', handleMouseClick);
 * 
 * // 对于触控或笔事件，handleMouseClick内部的函数不会被调用
 * 
 * @see PointerEvent - https://developer.mozilla.org/en-US/docs/Web/API/PointerEvent
 * @see pointerType - https://developer.mozilla.org/en-US/docs/Web/API/PointerEvent/pointerType
 */
export const whenMouse = (handler: WhenMouseHandler): WhenMouseHandler => {
  // 返回一个新的函数，这个函数会在事件发生时检查pointerType
  return (e: PointerEvent) =>
    // 只有当指针类型为'mouse'（鼠标）时，才执行传入的handler
    // 对于其他指针类型（如'touch'、'pen'），返回undefined（即不执行任何操作）
    e.pointerType === 'mouse' ? handler(e) : undefined;
};