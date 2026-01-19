/**
 * 轮询执行异步函数，直到满足指定条件或超时
 * 通过定期执行异步函数来检查特定条件，支持自定义间隔和超时机制
 * 
 * @template T - 异步函数返回值的类型
 * @param {() => Promise<T>} fn - 需要轮询执行的异步函数，返回一个 Promise
 * @param {(result: T) => boolean} condition - 条件函数，接收异步函数的执行结果，返回 true 表示满足条件停止轮询
 * @param {number} [interval=1000] - 轮询间隔时间（毫秒），默认 1000 毫秒
 * @param {number} [timeout=0] - 超时时间（毫秒），默认 0 表示不超时
 * @returns {Promise<T>} 满足条件时的结果，或超时/出错时拒绝的 Promise
 * 
 * @example
 * // 基本用法：轮询直到数据准备好
 * const data = await polling(
 *   () => checkDataReady(),
 *   (result) => result.ready === true,
 *   500
 * )
 * 
 * @example
 * // 设置超时时间
 * const data = await polling(
 *   () => fetchProcessingStatus(),
 *   (status) => status === 'completed',
 *   1000,
 *   30000 // 30秒超时
 * )
 * 
 * @example
 * // 处理超时和错误
 * try {
 *   const result = await polling(
 *     () => getTaskResult(),
 *     (result) => result !== null,
 *     500,
 *     10000
 *   )
 * } catch (error) {
 *   if (error.message === '轮询超时') {
 *     console.log('任务执行超时')
 *   } else {
 *     console.error('轮询出错:', error)
 *   }
 * }
 * 
 * @note
 * 1. 轮询从第一次执行 fn 开始，如果 condition 立即满足，则立即返回结果
 * 2. 轮询使用 setTimeout 实现，间隔时间为 interval 毫秒
 * 3. 如果 timeout > 0，则会在指定时间后超时并拒绝 Promise
 * 4. 轮询期间任何错误都会立即终止轮询并抛出错误
 * 5. 每次轮询都会检查是否超时，超时检查基于开始时间
 * 6. 递归调用 execute 函数实现连续轮询
 * 
 * @throws {Error} 当轮询超时时，抛出错误信息为 '轮询超时'
 * @throws {any} 异步函数执行过程中抛出的任何错误
 */
export async function polling<T>(
  fn: () => Promise<T>,
  condition: (result: T) => boolean,
  interval: number = 1000,
  timeout: number = 0
): Promise<T> {
  // 记录轮询开始时间，用于超时计算
  const startTime = Date.now();
  
  // 返回一个新的 Promise，包装轮询逻辑
  return new Promise((resolve, reject) => {
    // 内部递归函数，用于执行轮询逻辑
    const execute = async () => {
      try {
        // 执行异步函数
        const result = await fn();
        
        // 检查是否满足停止条件
        if (condition(result)) {
          // 条件满足，解析 Promise 并返回结果
          resolve(result);
          return;
        }
        
        // 检查是否超时（仅当 timeout > 0 时检查）
        if (timeout > 0 && Date.now() - startTime > timeout) {
          // 超时，拒绝 Promise
          reject(new Error('轮询超时'));
          return;
        }
        
        // 条件未满足且未超时，继续轮询
        // 使用 setTimeout 在指定间隔后再次执行
        setTimeout(execute, interval);
      } catch (error) {
        // 异步函数执行出错，拒绝 Promise
        reject(error);
      }
    };
    
    // 开始第一次轮询
    execute();
  });
}