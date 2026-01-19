/**
 * 防抖函数
 * 创建一个防抖函数，该函数会在最后一次调用后延迟指定的毫秒数执行
 * 支持配置在延迟开始前立即执行（leading）或延迟结束后执行（trailing）
 * 如果 leading 和 trailing 都为 false，函数将永远不会执行
 * 
 * @template T - 原函数的类型
 * @param {T} fn - 需要防抖处理的函数
 * @param {number} delay - 延迟时间（毫秒），必须是非负数
 * @param {Object} [options={}] - 配置选项
 * @param {boolean} [options.leading=false] - 是否在延迟开始前立即执行第一次调用
 * @param {boolean} [options.trailing=true] - 是否在延迟结束后执行最后一次调用
 * @returns {((...args: Parameters<T>) => void)} 防抖处理后的函数
 * 
 * @example
 * // 基本用法：在输入框输入时防抖搜索
 * const search = debounce((query: string) => {
 *   console.log(`搜索: ${query}`)
 * }, 300)
 * 
 * input.addEventListener('input', (e) => {
 *   search(e.target.value)
 * })
 * 
 * @example
 * // 配置 leading 为 true：立即执行第一次，后续调用防抖
 * const log = debounce(
 *   (msg: string) => console.log(msg),
 *   1000,
 *   { leading: true, trailing: false }
 * )
 * 
 * @example
 * // 配置 leading 和 trailing
 * const save = debounce(
 *   (data: any) => saveToServer(data),
 *   2000,
 *   { leading: true, trailing: true }
 * )
 * 
 * @note
 * 1. 防抖函数返回的函数在连续调用时，每次调用都会重置延迟计时器
 * 2. 如果 leading 为 true，第一次调用会立即执行，后续调用在延迟时间内会重置计时器
 * 3. 如果 trailing 为 true，最后一次调用会在延迟结束后执行
 * 4. 如果 leading 和 trailing 都为 true，则第一次调用立即执行，最后一次调用在延迟结束后执行
 * 5. 如果 leading 和 trailing 都为 false，则函数永远不会执行（通常不正确）
 * 6. 参数比较使用引用相等（===），确保执行时使用最新的参数
 * 
 * @see setTimeout - 用于延迟执行的 Web API
 * @see clearTimeout - 用于清除计时器的 Web API
 */
export const debounce = <T extends (...args: any[]) => any>(
  fn: T,
  delay: number,
  options: { leading?: boolean; trailing?: boolean } = {}
): ((...args: Parameters<T>) => void) => {
  // 解构配置选项，提供默认值
  // leading: 是否在延迟开始前立即执行，默认为 false
  // trailing: 是否在延迟结束后执行，默认为 true
  const { leading = false, trailing = true } = options
  
  // 存储 setTimeout 的返回值，用于清除计时器
  let timer: ReturnType<typeof setTimeout> | null = null
  
  // 存储最后一次调用的参数
  let lastArgs: Parameters<T> | null = null
  
  // 返回防抖处理后的函数
  return (...args: Parameters<T>) => {
    // 保存当前调用的参数
    lastArgs = args
    
    // 如果配置了 leading 并且当前没有活动的计时器
    if (leading && !timer) {
      // 立即执行原函数
      fn(...args)
    }
    
    // 如果已存在计时器，清除它（重置防抖）
    if (timer) {
      clearTimeout(timer)
    }
    
    // 如果配置了 trailing
    if (trailing) {
      // 设置新的计时器
      timer = setTimeout(() => {
        // 检查执行时是否仍然使用相同的参数（防止闭包中的旧参数）
        // 这确保只有在最后一次调用的参数匹配时才执行
        if (trailing && lastArgs === args) {
          // 执行原函数
          fn(...args)
        }
        // 执行完成后清除计时器引用
        timer = null
      }, delay)
    }
  }
}