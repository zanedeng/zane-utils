/**
 * 回调函数类型定义
 * 无参数、无返回值的函数
 */
type Callback = () => void

/**
 * 任务项接口定义
 * 包含回调函数和Promise的resolve/reject方法
 */
type Task = {
  /** 要执行的回调函数 */
  callback: Callback
  /** Promise的resolve方法 */
  resolve: () => void
  /** Promise的reject方法 */
  reject: (error: any) => void
}

/**
 * NextTick类 - 实现Vue.js风格的nextTick功能
 * 用于在下一个事件循环中执行回调，支持微任务和宏任务模式
 * 参考Vue.js的nextTick实现原理，提供类似的功能
 */
class NextTick {
  /** 待执行的任务队列 */
  private tasks: Task[] = []
  /** 标记是否已经有调度任务在执行中 */
  private pending = false
  /** 微任务执行函数，优先使用Promise，回退到setTimeout */
  private microTimerFunc: () => void
  /** 宏任务执行函数，优先使用setImmediate，回退到setTimeout */
  private macroTimerFunc: () => void
  /** 是否使用宏任务模式（默认使用微任务） */
  private useMacroTask = false

  constructor() {
    // 初始化微任务执行函数
    // 优先使用Promise实现，提供最精确的微任务调度
    if (typeof Promise !== 'undefined') {
      const p = Promise.resolve()
      this.microTimerFunc = () => {
        // 使用Promise.then在微任务队列中执行任务
        p.then(() => this.flushTasks())
      }
    } else {
      // Promise不可用时的回退方案，使用setTimeout模拟
      // 注意：setTimeout是宏任务，不是真正的微任务
      this.microTimerFunc = () => {
        setTimeout(() => this.flushTasks(), 0)
      }
    }

    // 初始化宏任务执行函数
    // 优先使用setImmediate（Node.js和部分浏览器），回退到setTimeout
    if (typeof setImmediate !== 'undefined') {
      this.macroTimerFunc = () => {
        // setImmediate在下一个宏任务中执行
        setImmediate(() => this.flushTasks())
      }
    } else {
      // setImmediate不可用时的回退方案
      this.macroTimerFunc = () => {
        setTimeout(() => this.flushTasks(), 0)
      }
    }
  }

  /**
   * 主方法：在下一个事件循环中执行回调函数
   * 类似于Vue.js的$nextTick方法，返回Promise以便链式调用
   * 
   * @param {Callback} [callback] - 可选的回调函数，在下一个事件循环中执行
   * @param {any} [ctx] - 回调函数的执行上下文（this）
   * @returns {Promise<void>} Promise对象，在任务执行完成时解析
   * 
   * @example
   * // 基本用法
   * nextTick(() => {
   *   console.log('在下一个事件循环中执行')
   * })
   * 
   * @example
   * // 使用Promise链式调用
   * nextTick().then(() => {
   *   console.log('任务完成')
   * })
   */
  nextTick(callback?: Callback, ctx?: any): Promise<void> {
    // 定义Promise的resolve和reject方法
    let _resolve: () => void
    let _reject: (error: any) => void

    // 创建Promise实例，用于异步控制
    const promise = new Promise<void>((resolve, reject) => {
      _resolve = resolve
      _reject = reject
    })

    // 创建任务对象
    const task: Task = {
      // 如果有回调函数，包装回调以处理执行上下文和错误
      callback: callback ? () => {
        try {
          // 调用回调函数，绑定执行上下文
          callback.call(ctx)
        } catch (error) {
          // 回调执行出错时，拒绝Promise
          _reject(error)
          return
        }
        // 回调执行成功，解析Promise
        _resolve()
      } : _resolve!, // 如果没有回调，直接使用resolve作为回调
      resolve: _resolve!,
      reject: _reject!
    }

    // 将任务添加到队列
    this.tasks.push(task)

    // 如果没有待处理的调度，开始调度任务执行
    if (!this.pending) {
      this.pending = true
      
      // 根据模式选择微任务或宏任务
      if (this.useMacroTask) {
        this.macroTimerFunc()
      } else {
        this.microTimerFunc()
      }
    }

    // 返回Promise，允许调用者等待任务完成
    return promise
  }

  /**
   * 将回调函数包装为使用宏任务模式执行
   * 用于需要确保在浏览器重绘后执行的特殊场景
   * 
   * @param {Callback} callback - 要包装的回调函数
   * @returns {Callback} 包装后的函数
   * 
   * @example
   * // 确保在浏览器重绘后执行
   * const wrappedCallback = nextTickInstance.withMacroTask(() => {
   *   console.log('在宏任务中执行')
   * })
   * wrappedCallback()
   */
  withMacroTask(callback: Callback): Callback {
    // 返回包装函数
    return () => {
      // 临时切换到宏任务模式
      this.useMacroTask = true
      try {
        // 执行原始回调
        return callback()
      } finally {
        // 无论回调执行是否成功，都恢复为微任务模式
        this.useMacroTask = false
      }
    }
  }

  /**
   * 清空并执行所有待处理任务
   * 此方法在微任务或宏任务中调用，确保在适当的时间执行回调
   */
  private flushTasks(): void {
    // 重置pending状态，允许新的调度
    this.pending = false
    // 复制当前任务队列，避免执行过程中队列被修改
    const copies = this.tasks.slice(0)
    // 清空原始队列
    this.tasks.length = 0
    
    // 按顺序执行所有任务
    for (let i = 0; i < copies.length; i++) {
      copies[i].callback()
    }
  }
}

/**
 * 导出的nextTick单例函数
 * 创建NextTick类的实例并绑定nextTick方法，提供全局可用的nextTick功能
 * 
 * @type {function(Callback?, any?): Promise<void>}
 * 
 * @example
 * // 使用导出的nextTick函数
 * nextTick(() => {
 *   console.log('DOM已更新')
 * }).then(() => {
 *   console.log('nextTick完成')
 * })
 */
export const nextTick = (() => {
  // 创建NextTick实例
  const instance = new NextTick()
  // 绑定实例的nextTick方法，确保this上下文正确
  return instance.nextTick.bind(instance)
})()