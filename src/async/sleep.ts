/**
 * 延迟函数，返回一个在指定毫秒数后解析的 Promise
 * 常用于异步操作中需要等待的场景，如轮询、动画、测试等
 * 
 * @param {number} ms - 延迟的毫秒数，必须是非负数
 * @returns {Promise<void>} 延迟指定时间后解析的 Promise
 * 
 * @example
 * // 基本用法：等待1秒
 * await sleep(1000)
 * console.log('1秒后执行')
 * 
 * @example
 * // 在循环中使用
 * for (let i = 0; i < 5; i++) {
 *   await sleep(500)
 *   console.log(`第${i + 1}次执行`)
 * }
 * 
 * @example
 * // 作为Promise链的一部分
 * sleep(2000)
 *   .then(() => console.log('2秒后执行'))
 *   .catch(() => console.error('延迟失败'))
 * 
 * @example
 * // 结合async/await使用
 * async function delayedOperation() {
 *   console.log('开始')
 *   await sleep(3000)
 *   console.log('3秒后结束')
 * }
 * 
 * @note
 * 如果传入的ms参数为0或负数，Promise会立即解析（下一个事件循环）
 * 但为了代码可读性，建议使用有意义的延迟时间
 * 
 * @see setTimeout - 底层使用的Web API定时器
 */
export const sleep = (ms: number): Promise<void> => {
  // 创建并返回一个新的Promise
  // Promise构造函数接收一个executor函数，该函数接收resolve和reject两个参数
  return new Promise(resolve => 
    // 使用setTimeout设置延迟
    // setTimeout的回调函数将在指定的毫秒数后执行
    // 当setTimeout的回调执行时，调用resolve()解析Promise
    setTimeout(resolve, ms)
  )
}