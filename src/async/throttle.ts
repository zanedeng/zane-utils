/**
 * 节流函数
 * 创建一个节流函数，该函数在指定的时间间隔内最多执行一次
 * 支持配置在时间间隔开始时立即执行（leading）或在时间间隔结束时执行（trailing）
 * 如果 leading 和 trailing 都为 false，函数将永远不会执行
 * 
 * @template T - 原函数的类型
 * @param {T} fn - 需要节流处理的函数
 * @param {number} interval - 时间间隔（毫秒），必须是非负数
 * @param {Object} [options={}] - 配置选项
 * @param {boolean} [options.leading=true] - 是否在时间间隔开始时立即执行第一次调用
 * @param {boolean} [options.trailing=true] - 是否在时间间隔结束时执行最后一次调用
 * @returns {((...args: Parameters<T>) => void)} 节流处理后的函数
 * 
 * @example
 * // 基本用法：在滚动事件中节流
 * const handleScroll = throttle(() => {
 *   console.log('滚动处理')
 * }, 200)
 * 
 * window.addEventListener('scroll', handleScroll)
 * 
 * @example
 * // 配置 leading 为 false，trailing 为 true：只在间隔结束时执行
 * const log = throttle(
 *   (msg: string) => console.log(msg),
 *   1000,
 *   { leading: false, trailing: true }
 * )
 * 
 * @example
 * // 配置 leading 和 trailing
 * const save = throttle(
 *   (data: any) => saveToServer(data),
 *   2000,
 *   { leading: true, trailing: true }
 * )
 * 
 * @note
 * 1. 节流函数返回的函数在连续调用时，在指定时间间隔内最多执行一次
 * 2. 如果 leading 为 true，第一次调用会立即执行，后续调用在间隔时间内会被忽略
 * 3. 如果 trailing 为 true，在间隔结束时，如果有待执行的调用，则执行最后一次调用
 * 4. 如果 leading 和 trailing 都为 true，则第一次调用立即执行，最后一次调用在间隔结束时执行
 * 5. 如果 leading 和 trailing 都为 false，则函数永远不会执行（通常不正确）
 * 6. 函数执行时间点基于 Date.now()，使用剩余时间计算延迟
 * 
 * @see setTimeout - 用于延迟执行的 Web API
 * @see clearTimeout - 用于清除计时器的 Web API
 * @see Date.now - 用于获取当前时间戳
 */
export const throttle = <T extends (...args: any[]) => any>(
  fn: T,
  interval: number,
  options: { leading?: boolean; trailing?: boolean } = {}
): ((...args: Parameters<T>) => void) => {
  // 解构配置选项，提供默认值
  // leading: 是否在间隔开始时立即执行，默认为 true
  // trailing: 是否在间隔结束时执行，默认为 true
  const { leading = true, trailing = true } = options
  
  // 存储 setTimeout 的返回值，用于清除计时器
  let timer: ReturnType<typeof setTimeout> | null = null
  
  // 存储最后一次执行的时间戳
  let lastExecTime = 0
  
  // 存储最后一次调用的参数
  let lastArgs: Parameters<T> | null = null
  
  // 执行原函数的辅助函数，同时更新最后执行时间和清除计时器
  const execute = (args: Parameters<T>) => {
    // 更新最后执行时间为当前时间
    lastExecTime = Date.now()
    // 执行原函数
    fn(...args)
    // 清除计时器引用
    timer = null
  }
  
  // 返回节流处理后的函数
  return (...args: Parameters<T>) => {
    // 保存当前调用的参数
    lastArgs = args
    // 获取当前时间戳
    const now = Date.now()
    
    // 如果 leading 为 false 且从未执行过，设置 lastExecTime 为当前时间
    // 这样第一次调用不会立即执行，而是等待间隔时间
    if (!lastExecTime && !leading) {
      lastExecTime = now
    }
    
    // 计算距离下一次执行还需要等待的时间
    const remaining = interval - (now - lastExecTime)
    
    // 如果不需要等待（剩余时间小于等于0），则立即执行
    if (remaining <= 0) {
      // 如果存在计时器，清除它，因为我们要立即执行
      if (timer) {
        clearTimeout(timer)
        timer = null
      }
      // 执行原函数
      execute(args)
    } else if (!timer && trailing) {
      // 如果还有剩余时间，且 trailing 为 true，并且没有设置计时器
      // 设置一个计时器，在剩余时间后执行最后一次调用的参数
      timer = setTimeout(() => {
        // 注意：这里执行的是 lastArgs!，即最后一次调用的参数
        execute(lastArgs!)
      }, remaining)
    }
  }
}