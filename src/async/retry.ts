/**
 * 带重试机制的异步操作执行器
 * 当异步操作失败时，根据配置进行指定次数的重试，支持自定义重试条件和延迟
 * 
 * @template T - 异步操作的返回类型
 * @param {() => Promise<T>} fn - 需要执行的异步函数，返回一个 Promise
 * @param {Object} [options={}] - 重试配置选项
 * @param {number} [options.retries=3] - 最大重试次数，包括第一次尝试
 * @param {number} [options.delay=1000] - 重试之间的延迟时间（毫秒）
 * @param {(error: Error) => boolean} [options.shouldRetry] - 判断是否应该重试的函数，返回 true 表示应该重试
 * @returns {Promise<T>} 异步操作的结果，如果所有重试都失败，则抛出最后一次的错误
 * 
 * @example
 * // 基本用法：最多重试3次，每次间隔1秒
 * const result = await retry(() => fetchData())
 * 
 * @example
 * // 自定义重试次数和延迟
 * const result = await retry(() => fetchData(), {
 *   retries: 5,
 *   delay: 2000
 * })
 * 
 * @example
 * // 自定义重试条件：只有特定错误才重试
 * const result = await retry(() => fetchData(), {
 *   shouldRetry: (error) => error.statusCode === 500
 * })
 * 
 * @example
 * // 处理所有重试都失败的情况
 * try {
 *   const result = await retry(() => fetchData(), { retries: 3 })
 * } catch (error) {
 *   console.error('所有重试都失败了:', error)
 * }
 * 
 * @note
 * 1. 重试次数包括第一次尝试，例如 retries: 3 表示最多尝试 3 次（第一次 + 最多 2 次重试）
 * 2. 重试延迟使用 setTimeout 实现，是异步延迟
 * 3. 如果提供了 shouldRetry 函数，只有返回 true 时才会重试
 * 4. 重试采用递归实现，每次重试都会增加延迟
 * 5. 重试过程中，如果达到最大重试次数或 shouldRetry 返回 false，则抛出最后一个错误
 * 
 * @throws {Error} 当所有重试都失败时，抛出最后一次的错误
 */
export const retry = <T>(
  fn: () => Promise<T>,
  options: {
    retries?: number
    delay?: number
    shouldRetry?: (error: Error) => boolean
  } = {}
): Promise<T> => {
  // 解构配置参数，提供默认值
  // retries: 最大重试次数，默认为3
  // delay: 重试延迟，默认为1000毫秒
  // shouldRetry: 重试条件函数，默认始终返回true（即总是重试）
  const { retries = 3, delay = 1000, shouldRetry = () => true } = options
  
  // 内部递归函数，用于执行重试逻辑
  // attemptNumber: 当前尝试次数（从1开始计数）
  const attempt = (attemptNumber: number): Promise<T> => {
    // 执行异步函数，捕获可能的错误
    return fn().catch((error: Error) => {
      // 检查是否应该继续重试：
      // 1. 当前尝试次数是否已达到最大重试次数
      // 2. shouldRetry函数是否返回true
      if (attemptNumber >= retries || !shouldRetry(error)) {
        // 不满足重试条件，抛出错误，终止重试
        throw error
      }
      
      // 满足重试条件，创建一个延迟Promise
      return new Promise<T>(resolve => {
        // 设置延迟，然后递归调用attempt函数进行下一次尝试
        setTimeout(() => {
          // 递归调用，attemptNumber + 1 表示增加尝试次数
          resolve(attempt(attemptNumber + 1))
        }, delay)
      })
    })
  }
  
  // 开始第一次尝试（attemptNumber = 1）
  return attempt(1)
}