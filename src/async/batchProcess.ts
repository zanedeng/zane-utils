/**
 * 批量处理异步任务的函数
 * 将任务数组按指定批次大小分组，每个批次内的任务并发执行，批次之间顺序执行
 * 如果某个任务失败，整个批次会立即失败，不会继续执行后续批次
 * 
 * @template T - 异步任务返回值的类型
 * @param {Array<() => Promise<T>>} tasks - 异步任务数组，每个元素是返回 Promise 的函数
 * @param {number} batchSize - 每批处理的任务数量，必须大于 0
 * @returns {Promise<T[]>} Promise 解析为所有任务的结果数组，按原始顺序排列
 * 
 * @example
 * // 基本用法：每批最多处理 3 个任务
 * const tasks = [
 *   () => fetchUser(1),
 *   () => fetchUser(2),
 *   () => fetchUser(3),
 *   () => fetchUser(4),
 *   () => fetchUser(5)
 * ]
 * 
 * const results = await batchProcess(tasks, 3)
 * // 先并发执行前 3 个任务，完成后并发执行后 2 个任务
 * 
 * @example
 * // 处理少量任务
 * const results = await batchProcess(
 *   [() => task1(), () => task2()],
 *   5
 * ) // 一次性执行所有任务
 * 
 * @example
 * // 处理错误情况
 * try {
 *   const results = await batchProcess(tasks, 2)
 * } catch (error) {
 *   console.error('批量处理失败:', error)
 * }
 * 
 * @note
 * 1. 批次划分：如果任务总数不是批次大小的整数倍，最后一个批次会包含剩余的任务
 * 2. 执行顺序：批次之间顺序执行，批次内任务并发执行，使用 Promise.all
 * 3. 错误处理：如果批次内任一任务失败，整个批次失败，不会继续执行后续批次
 * 4. 结果顺序：返回的结果数组保持与原始任务数组相同的顺序
 * 5. 内存使用：每个批次的结果都会存储在内存中，直到所有批次完成
 * 6. 性能考虑：适合处理大量需要控制并发数的异步任务，如 API 调用
 * 
 * @throws {any} 当任何任务失败时，立即抛出该任务失败的错误
 * 
 * @see Promise.all - 用于并发执行批次内任务
 * @see Array.slice - 用于分割任务数组
 * @see Array.map - 用于将任务函数数组转换为 Promise 数组
 */
export async function batchProcess<T>(
  tasks: Array<() => Promise<T>>,
  batchSize: number
): Promise<T[]> {
  // 存储所有批次的结果
  const results: T[] = [];
  
  // 循环处理每个批次，每次跳过一个批次的大小
  for (let i = 0; i < tasks.length; i += batchSize) {
    // 提取当前批次的任务，使用 slice 获取任务子数组
    // i 到 i + batchSize 之间的任务（不包括 i + batchSize）
    const batch = tasks.slice(i, i + batchSize);
    
    // 并发执行当前批次的所有任务
    // 使用 map 将任务函数转换为 Promise，然后使用 Promise.all 并发执行
    const batchResults = await Promise.all(batch.map(task => task()));
    
    // 将当前批次的结果添加到总结果数组中
    // 使用扩展运算符将批次结果展开后添加到结果数组
    results.push(...batchResults);
  }
  
  // 返回所有任务的结果
  return results;
}