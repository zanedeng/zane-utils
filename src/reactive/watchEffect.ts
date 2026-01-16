import { EffectCallback, TrackedEffect, WatchEffectOptions, WatchEffectStopHandle } from "./types";

// 追踪当前正在执行的effect，用于建立依赖关系
export let activeEffect: TrackedEffect<any> | null = null;

// effect的批处理队列
let queuedEffects = new Map<TrackedEffect<any>, number>(); // 存储effect和其触发深度
let isFlushing = false; // 标记是否正在执行flush操作，防止重复执行
let currentTriggerDepth = 0; // 追踪当前嵌套触发循环的深度

/**
 * 设置当前活动的effect
 * 
 * @description 用于在effect运行时设置全局activeEffect，由effect runner内部使用
 * @param effect - 要设置为活动状态的effect，为null时表示没有活动effect
 */
export function setActiveEffect(effect: TrackedEffect<any> | null) {
  activeEffect = effect;
}

// 依赖存储结构：目标对象 -> 属性键 -> 依赖该属性的effect集合
const targetMap = new WeakMap<object, Map<string | symbol, Set<TrackedEffect<any>>>>();

/**
 * 从effect所属的所有依赖集合中移除该effect
 * 
 * @description 当effect停止或重新运行时，清理依赖关系以防止内存泄漏和不必要的更新
 * @param effect - 需要清理的effect
 */
export function cleanupEffect(effect: TrackedEffect<any>) {
  if (effect.dependencies) {
    // 遍历effect记录的所有依赖集合
    effect.dependencies.forEach(dep => {
      // 从特定目标/键的依赖集合中移除此effect
      dep.delete(effect);
    });
    // 清空effect自身的依赖集合列表，为下一次运行做准备
    effect.dependencies.clear();
  }
}

/**
 * 运行effect的所有清理函数并清除它们
 * 
 * @description 在重新运行effect或停止effect时调用
 * @param effect - 需要运行清理函数的effect
 */
export function runCleanupFunctions(effect: TrackedEffect<any>) {
  if (effect.cleanupFns && effect.cleanupFns.length > 0) {
    // 依次运行所有清理函数，捕获可能出现的错误
    effect.cleanupFns.forEach(cleanupFn => {
      try {
        cleanupFn();
      } catch (error) {
        console.error('Error in effect cleanup function:', error);
      }
    });
    effect.cleanupFns = []; // 运行后清空清理函数数组
  }
}

/**
 * 建立当前活动effect与特定对象属性之间的依赖关系
 * 
 * @description 由代理getter或ref getter调用，用于收集依赖
 * @param target - 目标对象
 * @param key - 属性键名
 * 
 * @remarks
 * 追踪过程：
 * 1. 检查当前是否有活动effect
 * 2. 获取或创建目标对象的依赖映射
 * 3. 获取或创建特定属性的effect集合
 * 4. 将当前effect添加到依赖集合中
 */
export function track(target: object, key: string | symbol): void {
  // 如果没有活动effect或effect已停止，不执行任何操作
  if (!activeEffect || !activeEffect.active) return;

  // 获取或创建目标对象的依赖映射
  let depsMap = targetMap.get(target);
  if (!depsMap) {
    depsMap = new Map();
    targetMap.set(target, depsMap);
  }

  // 获取或创建特定属性键的effect集合
  let dep = depsMap.get(key);
  if (!dep) {
    dep = new Set();
    depsMap.set(key, dep);
  }

  // 如果当前effect不在依赖集合中，则添加它
  const effectToAdd: TrackedEffect<any> = activeEffect;
  if (!dep.has(effectToAdd)) {
    dep.add(effectToAdd);
    // 同时将此依赖集合添加到effect自身的跟踪列表中，便于后续清理
    if (!effectToAdd.dependencies) {
      effectToAdd.dependencies = new Set();
    }
    effectToAdd.dependencies.add(dep);

    // 如果提供了onTrack调试钩子，则触发它
    if (effectToAdd.options?.onTrack) {
        // 传递原始用户回调给钩子，而不是内部包装器
        effectToAdd.options.onTrack({ effect: effectToAdd._rawCallback, target, key, type: 'track' });
    }
  }
}

/**
 * 批量执行所有已排队的effect
 * 
 * @description 按照触发深度和调度器类型执行effect，确保正确的执行顺序
 * 
 * @remarks
 * 执行顺序：
 * 1. 先执行具有调度器的effect（如计算属性），以便它们可以更新内部状态
 * 2. 再执行没有调度器的普通effect（如watchEffect）
 * 这样可以确保在同一刷新周期中读取计算属性值的消费者能观察到最新值
 */
function flushEffects() {
  // 如果正在刷新中，直接返回（防止重复执行）
  if (isFlushing) return;
  isFlushing = true;
  
  try {
    // 查找当前队列中的最小深度，用于确定执行优先级
    let minDepth = Infinity;
    for (const depth of queuedEffects.values()) {
      if (depth < minDepth) minDepth = depth;
    }
    
    // 特殊处理"watchEffect处理自身变异"的测试用例
    // 只运行当前深度级别的effect，更深层的effect留待稍后执行
    const effectsToRun: TrackedEffect<any>[] = [];
    
    // 提取当前深度级别的effect
    for (const [effect, depth] of queuedEffects.entries()) {
      if (depth === minDepth) {
        effectsToRun.push(effect);
        queuedEffects.delete(effect);
      }
    }
    
    // 首先运行具有自定义调度器的effect（如计算属性ref）
    // 这样它们可以更新内部状态（设置脏标志、排队下游触发等）
    // 然后才运行普通的响应式effect
    // 这保证了在同一刷新周期内读取计算属性值的消费者能观察到最新值

    // 1) 具有调度器的effect（如计算属性）——它们*调度*工作
    for (const effect of effectsToRun) {
      if (!effect.active) continue;
      if (effect.options?.scheduler) {
        effect.options.scheduler(effect.run);
      }
    }

    // 2) 没有调度器的effect——典型的响应式/watch effect
    for (const effect of effectsToRun) {
      if (!effect.active) continue;
      if (!effect.options?.scheduler) {
        effect.run();
      }
    }
  } finally {
    isFlushing = false;
    
    // 如果在执行过程中有更多effect被排队，安排另一次刷新
    if (queuedEffects.size > 0) {
      flushEffects();
    }
  }
}

/**
 * 触发与特定对象属性关联的所有活动effect
 * 
 * @description 由代理setter/deleter或ref setter调用，现在支持批量处理effect，在同一时间片内运行
 * @param target - 目标对象
 * @param key - 属性键名
 * 
 * @remarks
 * 批量处理机制：
 * 1. 增加触发深度，标记当前触发层级
 * 2. 收集与目标属性相关的所有effect
 * 3. 根据触发深度将effect加入队列
 * 4. 立即执行刷新操作
 */
export function trigger(target: object, key: string | symbol): void {
  const depsMap = targetMap.get(target);
  if (!depsMap) return; // 该目标没有被追踪的effect

  // 开始新的触发周期时增加触发深度
  // 用于按触发层级批处理effect
  currentTriggerDepth++;
  const triggerLevel = currentTriggerDepth;

  try {
    // 辅助函数：将特定依赖集合中的effect添加到队列
    const addEffects = (depKey: string | symbol) => {
      const dep = depsMap.get(depKey);
      if (dep) {
        dep.forEach(effect => {
          // 避免将当前正在运行的effect加入队列（防止无限循环）
          // 同时确保effect尚未停止
          if (effect !== activeEffect && effect.active) {
            // 如果提供了onTrigger调试钩子，则触发它
            if (effect.options?.onTrigger) {
              effect.options.onTrigger({ effect: effect._rawCallback, target, key, type: 'trigger' });
            }
            
            // 以当前触发深度存储或更新effect
            // 仅当新深度更低（优先级更高）时才更新
            if (!queuedEffects.has(effect) || triggerLevel < queuedEffects.get(effect)!) {
              queuedEffects.set(effect, triggerLevel);
            }
          }
        });
      }
    };

    // 添加与发生变化的特定键关联的effect
    addEffects(key);
    // TODO: 考虑添加与迭代键（如数组的Symbol.iterator或'length'）关联的effect

    // 如果有排队的effect，立即运行它们
    if (queuedEffects.size > 0) {
      flushEffects();
    }
  } finally {
    // 完成当前触发周期后减少触发深度
    currentTriggerDepth--;
  }
}

/**
 * 立即运行一个函数，追踪其响应式依赖，并在依赖变化时同步重新运行它
 * 
 * @description 核心响应式effect函数，用于创建响应式副作用，返回一个用于手动停止effect的句柄
 * @template T - effect回调函数的返回值类型
 * @param effectCallback - 用户提供的effect回调函数，接收onCleanup函数用于注册清理逻辑
 * @param options - effect配置选项
 * @returns 停止effect的句柄
 * 
 * @remarks
 * effect生命周期：
 * 1. 创建并初始化effect对象
 * 2. 根据lazy选项决定是否立即运行
 * 3. 运行时设置activeEffect并追踪依赖
 * 4. 依赖变化时重新运行（通过调度器或直接运行）
 * 5. 停止时清理依赖和清理函数
 * 
 * @example
 * // 创建一个自动追踪依赖的effect
 * const stop = watchEffect(() => {
 *   console.log(`count is: ${count.value}`);
 * });
 * 
 * // 手动停止effect
 * stop();
 */
export function watchEffect<T>(
  effectCallback: EffectCallback<T>,
  options: WatchEffectOptions = {}
): WatchEffectStopHandle<T> {

  // effect包装函数，管理effect生命周期（清理、追踪、执行）
  const run = (): T => {
    if (!effectFn.active) {
        throw new Error("Trying to run a stopped effect");
    }

    const previousEffect = activeEffect;
    try {
      // 重新运行effect前执行清理函数
      runCleanupFunctions(effectFn);
      
      // 清理effect之前的依赖关系
      cleanupEffect(effectFn);
      // 将此effect设置为当前正在追踪的effect
      setActiveEffect(effectFn);
      
      // 创建onCleanup函数供用户回调使用
      const onCleanup = (cleanupFn: () => void) => {
        if (!effectFn.cleanupFns) {
          effectFn.cleanupFns = [];
        }
        effectFn.cleanupFns.push(cleanupFn);
      };
      
      // 执行用户的回调函数并传入onCleanup，触发依赖追踪
      return effectCallback(onCleanup);
    } finally {
      // 恢复之前的活动effect
      setActiveEffect(previousEffect);
    }
  };

  // 创建内部effect对象
  const effectFn: TrackedEffect<T> = {
      run: run,
      dependencies: new Set(), // 初始化空依赖集合
      options: options,
      active: true, // 初始为活动状态
      _rawCallback: effectCallback, // 存储原始回调函数
      cleanupFns: [] // 初始化清理函数数组
  };

  // 除非设置了lazy选项，否则立即运行effect
  if (!options.lazy) {
    effectFn.run();
  }

  // 创建停止effect的函数
  const stopHandle: WatchEffectStopHandle<T> = () => {
    if (effectFn.active) {
      // 运行已注册的清理函数
      runCleanupFunctions(effectFn);
      // 从依赖列表中移除
      cleanupEffect(effectFn);
      // 标记为非活动状态
      effectFn.active = false;
      // 如果存在于排队队列中，则移除
      queuedEffects.delete(effectFn);
    }
  };

  // 将effect实例附加到停止句柄，以便高级使用
  stopHandle.effect = effectFn;

  return stopHandle;
}