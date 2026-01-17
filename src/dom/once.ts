import { off } from "./off"
import { on } from "./on"

/**
 * 绑定一次性事件监听器
 * 为指定元素添加一个只执行一次的事件监听器，触发后自动移除
 * 
 * @param {HTMLElement} el - 要绑定事件的DOM元素
 * @param {string} event - 要监听的事件名称（如：'click', 'mouseover'等）
 * @param {EventListener} fn - 事件触发时执行的回调函数
 * @returns {void}
 * 
 * @example
 * // 为按钮添加一次性点击事件
 * const button = document.getElementById('myButton')
 * once(button, 'click', () => {
 *   console.log('这个按钮只能点击一次！')
 * })
 */
export function once(el: HTMLElement, event: string, fn: EventListener): void {
  // 创建内部事件监听器函数
  // 这个函数包装了用户传入的回调，并在执行后自动移除事件监听
  const listener = function (this: any, ...args: [evt: Event]) {
    // 检查回调函数是否存在
    if (fn) {
      // 使用apply调用用户传入的回调函数
      // 保留原始函数的this上下文和所有参数
      fn.apply(this, args)
    }
    // 事件执行后，立即移除事件监听器
    // 这是实现"一次性"事件的关键步骤
    off(el, event, listener)
  }
  
  // 使用现有的on函数为元素添加事件监听器
  // 注意：这里添加的是我们创建的listener函数，而不是用户传入的fn函数
  on(el, event, listener)
}