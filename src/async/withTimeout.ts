/**
 * 为 Promise 添加超时功能
 * 将原始 Promise 与一个超时 Promise 进行竞态，如果原始 Promise 在指定时间内未完成，则抛出超时错误
 * 
 * @template T - 原始 Promise 的解析值类型
 * @param {Promise<T>} promise - 需要添加超时机制的原始 Promise
 * @param {number} timeout - 超时时间（毫秒），必须是非负数
 * @param {string} [errorMessage='Operation timeout'] - 超时时的错误信息
 * @returns {Promise<T>} 包装后的 Promise，可能解析为原始 Promise 的结果，也可能因超时而被拒绝
 * 
 * @example
 * // 基本用法：为请求添加 5 秒超时
 * const data = await withTimeout(fetchData(), 5000)
 * 
 * @example
 * // 使用自定义错误信息
 * const data = await withTimeout(
 *   fetchData(), 
 *   3000, 
 *   '数据请求超时，请重试'
 * )
 * 
 * @example
 * // 处理超时错误
 * try {
 *   const result = await withTimeout(longRunningTask(), 2000)
 * } catch (error) {
 *   if (error.message === 'Operation timeout') {
 *     console.log('任务超时')
 *   } else {
 *     console.log('其他错误', error)
 *   }
 * }
 * 
 * @note
 * 1. 此函数使用 Promise.race 实现竞态，哪个 Promise 先完成就采用哪个的结果
 * 2. 超时后，原始 Promise 并不会被取消，仍然会继续执行
 * 3. 如果 timeout 为 0，则会立即超时（下一个事件循环）
 * 4. 如果原始 Promise 比超时更早完成，超时 Promise 仍会在后台完成，但结果被忽略
 * 
 * @throws {Error} 当超时发生时，会抛出带有指定错误信息的 Error 对象
 * @throws {any} 原始 Promise 可能抛出的任何错误
 * 
 * @see Promise.race - 用于实现竞态的 Promise API
 * @see setTimeout - 用于创建超时计时器
 */
export const withTimeout = <T>(
  promise: Promise<T>,
  timeout: number,
  errorMessage: string = 'Operation timeout'
): Promise<T> => {
  // 创建超时 Promise，在指定时间后拒绝
  // 使用 Promise 构造函数创建，在超时后调用 reject 并传递错误信息
  const timeoutPromise = new Promise<T>((_, reject) => {
    // 使用 setTimeout 设置超时计时器
    // 计时器到期后，创建一个新的 Error 对象并拒绝 Promise
    setTimeout(() => reject(new Error(errorMessage)), timeout)
  })
  
  // 使用 Promise.race 竞态原始 Promise 和超时 Promise
  // Promise.race 返回一个新的 Promise，该 Promise 在参数中最先完成/拒绝的 Promise 完成/拒绝时完成/拒绝
  // 使用类型断言确保返回类型为 Promise<T>
  return Promise.race([promise, timeoutPromise]) as Promise<T>
}