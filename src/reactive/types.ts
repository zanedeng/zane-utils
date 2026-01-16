import { isComputedSymbol, isRefSymbol } from "./constants";

/**
 * 表示嵌套属性的路径
 * 
 * @description 用于描述对象树中属性的访问路径，支持字符串、数字和Symbol类型的键
 * @example
 * // 路径示例
 * ['users', 0, 'name'] // 表示访问 users[0].name
 * ['settings', 'theme'] // 表示访问 settings.theme
 */
export type Path = (string | number | symbol)[];

/**
 * 状态变化操作类型
 * 
 * @description 定义了响应式系统中所有可能的状态变化操作类型
 * 
 * @property 'set' - 设置对象属性值
 * @property 'delete' - 删除对象属性
 * @property 'array-push' - 数组push操作
 * @property 'array-pop' - 数组pop操作
 * @property 'array-splice' - 数组splice操作
 * @property 'array-shift' - 数组shift操作
 * @property 'array-unshift' - 数组unshift操作
 * @property 'map-set' - Map的set操作
 * @property 'map-delete' - Map的delete操作
 * @property 'map-clear' - Map的clear操作
 * @property 'set-add' - Set的add操作
 * @property 'set-delete' - Set的delete操作
 * @property 'set-clear' - Set的clear操作
 * @property 'replace' - 替换整个对象
 */
export type ActionType = 
  | 'set'
  | 'delete'
  | 'array-push'
  | 'array-pop'
  | 'array-splice'
  | 'array-shift'
  | 'array-unshift'
  | 'map-set'
  | 'map-delete'
  | 'map-clear'
  | 'set-add'
  | 'set-delete'
  | 'set-clear'
  | 'replace';

/**
 * 状态变化事件
 * 
 * @description 响应式代理发出的单个状态变化事件的表示
 * 
 * @interface
 * @property action - 操作类型
 * @property path - 发生变异的对象/集合的路径（对于set/delete操作是父级路径）
 * @property newValue - 新值（用于set、map-set操作）
 * @property oldValue - 旧值（用于set、delete、array-pop、array-shift、map-delete、set-delete操作）
 * @property key - 键（用于map-set、map-delete操作，或array-splice操作的起始索引）
 * @property value - 值（用于set-add、set-delete操作）
 * @property items - 项目数组（用于array-push、array-unshift、array-splice操作添加的项目）
 * @property deleteCount - 删除数量（用于array-splice操作）
 * @property oldValues - 旧值数组（用于array-splice操作移除的项目）
 */
export interface StateEvent {
  action: ActionType;
  path: Path; // 发生变异的对象/集合的路径（对于set/delete操作是父级路径）

  // --- 特定操作相关的字段 ---
  newValue?: any;  // 用于set、map-set操作
  oldValue?: any;  // 用于set、delete、array-pop、array-shift、map-delete、set-delete操作
  key?: any;       // 用于map-set、map-delete操作，或array-splice操作的起始索引
  value?: any;     // 用于set-add、set-delete操作
  items?: any[];   // 用于array-push、array-unshift、array-splice操作添加的项目
  deleteCount?: number; // 用于array-splice操作
  oldValues?: any[];   // 用于array-splice操作移除的项目
}

/**
 * 状态变化事件回调函数
 * 
 * @description 用于发出状态变化事件的回调函数类型
 * @param event - 状态变化事件
 */
export type EmitFunction = (event: StateEvent) => void;

/**
 * 监听选项
 * 
 * @description 配置监听行为的选项
 * 
 * @interface
 * @property immediate - 如果为true，立即以初始值运行回调函数
 * @property deep - 如果为true，深度遍历源以查找依赖（对象默认为true）
 */
export interface WatchOptions {
  immediate?: boolean; // 如果为true，立即以初始值运行回调函数
  deep?: boolean;      // 如果为true，深度遍历源以查找依赖（对象默认为true）
}

/**
 * watchEffect停止句柄
 * 
 * @description watchEffect返回的停止句柄，允许停止副作用
 * 同时暴露内部effect实例供高级用例使用
 * 
 * @interface
 * @template T - effect的返回值类型
 * @property effect - 内部effect实例
 */
export interface WatchEffectStopHandle<T = any> {
  (): void; // 停止函数
  effect: TrackedEffect<T>; // 内部effect实例
}

/**
 * 调度器函数类型
 * 
 * @description 自定义调度函数，用于控制何时以及如何运行effect
 * @param job - 要执行的effect函数
 */
export type Scheduler = (job: () => void) => void;

/**
 * watchEffect配置选项
 * 
 * @description 配置watchEffect行为的选项
 * 
 * @interface
 * @property lazy - 如果为true，创建时不会立即运行effect
 * @property scheduler - 自定义函数，控制在触发后如何/何时运行effect
 * @property onTrack - 调试钩子，当追踪依赖时调用
 * @property onTrigger - 调试钩子，当effect被触发时调用
 */
export interface WatchEffectOptions {
  lazy?: boolean; // 如果为true，创建时不会立即运行effect
  scheduler?: Scheduler; // 自定义函数，控制在触发后如何/何时运行effect
  onTrack?: (event: { effect: EffectCallback<any>; target: object; key: string | symbol; type: 'track' }) => void; // 调试钩子，当追踪依赖时调用
  onTrigger?: (event: { effect: EffectCallback<any>; target: object; key: string | symbol; type: 'trigger' }) => void; // 调试钩子，当effect被触发时调用
}

/**
 * effect回调函数类型
 * 
 * @description 用户提供的副作用回调函数
 * @template T - effect的返回值类型
 * @param onCleanup - 用于注册清理函数的回调
 * @returns effect的返回值
 */
export type EffectCallback<T = any> = (onCleanup: (cleanupFn: () => void) => void) => T;

/**
 * 响应式effect的内部表示
 * 
 * @description 追踪依赖的effect的内部表示结构
 * 
 * @interface
 * @template T - effect的返回值类型
 * @property run - 执行effect的函数，处理清理和activeEffect管理
 * @property dependencies - 追踪此effect所属的依赖集合，用于清理
 * @property options - effect配置选项
 * @property active - 标志effect当前是否活跃（未停止）
 * @property _rawCallback - 原始用户提供的回调函数
 * @property triggerDepth - 追踪此effect在哪个深度被触发（用于批处理）
 * @property cleanupFns - 通过onCleanup注册的清理函数数组
 */
export interface TrackedEffect<T = any> {
  run: () => T; // 执行effect的函数，处理清理和activeEffect管理
  dependencies?: Set<Set<TrackedEffect<any>>>; // 追踪此effect所属的依赖集合，用于清理
  options?: WatchEffectOptions;
  active?: boolean; // 标志effect当前是否活跃（未停止）
  _rawCallback: EffectCallback<T>; // 原始用户提供的回调函数
  triggerDepth?: number; // 追踪此effect在哪个深度被触发（用于批处理）
  cleanupFns?: (() => void)[]; // 清理函数，通过onCleanup注册
}

/**
 * 响应式引用接口
 * 
 * @description 具有响应式.value属性的引用对象
 * 
 * @interface
 * @template T - 引用的值类型
 * @property value - 引用的值
 * @property [isRefSymbol] - 内部标记，标识这是一个ref
 */
export interface Ref<T = any> {
  value: T;
  // 内部标记
  readonly [isRefSymbol]: true;
}

/**
 * 计算属性的getter函数类型
 * @template T - 计算属性的返回值类型
 */
export type ComputedGetter<T> = () => T;

/**
 * 计算属性的setter函数类型
 * @template T - 计算属性的值类型
 */
export type ComputedSetter<T> = (v: T) => void;

/**
 * 可写计算属性选项
 * 
 * @description 配置可写计算属性的getter和setter
 * 
 * @interface
 * @template T - 计算属性的值类型
 * @property get - 计算属性的getter函数
 * @property set - 计算属性的setter函数
 */
export interface WritableComputedOptions<T> {
  get: ComputedGetter<T>;
  set: ComputedSetter<T>;
}

/**
 * 计算属性引用接口
 * 
 * @description 类似于ref但只读，并且派生自getter函数
 * 
 * @interface
 * @template T - 计算属性的值类型
 * @extends Omit<Ref<T>, 'value'> - 继承Ref但不包括value属性（重写为只读）
 * @property value - 只读的计算属性值
 * @property [isComputedSymbol] - 内部标记，标识这是一个计算属性
 * @property [isRefSymbol] - 内部标记，类型检查时标记为ref-like
 * @property stop - 暴露停止句柄用于手动清理
 */
export interface ComputedRef<T = any> extends Omit<Ref<T>, 'value'> {
  readonly value: T;
  readonly [isComputedSymbol]: true;
  readonly [isRefSymbol]: true; // 类型检查时标记为ref-like
  readonly stop: WatchEffectStopHandle<T>; // 暴露停止句柄用于手动清理
}

/**
 * 可写计算属性引用接口
 * 
 * @description 可写计算属性的接口，继承自Ref
 * 
 * @interface
 * @template T - 计算属性的值类型
 * @extends Ref<T> - 继承Ref接口
 * @property [isComputedSymbol] - 内部标记，标识这是一个计算属性
 * @property [isRefSymbol] - 内部标记，标识这是一个ref
 * @property stop - 暴露停止句柄用于手动清理
 */
export interface WritableComputedRef<T> extends Ref<T> {
    readonly [isComputedSymbol]: true;
    readonly [isRefSymbol]: true;
    readonly stop: WatchEffectStopHandle<T>; // 暴露停止句柄用于手动清理
}

/**
 * 可"解包"为值的基础类型
 * 
 * @description 可以是Ref、ComputedRef或getter函数
 * @template T - 解包后的值类型
 */
export type BaseWatchSource<T = any> = Ref<T> | ComputedRef<T> | (() => T);

/**
 * 监听源类型
 * 
 * @description 用户提供给watch函数的监听源，可以是单个可解包源或普通对象/值
 * @template T - 值的类型
 */
export type WatchSource<T = any> = BaseWatchSource<T> | T;

/**
 * 从单个监听源推断解包值的类型
 * 
 * @description 这是类型推断的核心
 * @template T - 监听源类型
 * 
 * @example
 * // 对于 Ref<V>, ComputedRef<V>, 或 () => V，解包类型是 V
 * type Example1 = UnwrapWatchSource<Ref<number>>; // number
 * type Example2 = UnwrapWatchSource<() => string>; // string
 * 
 * // 对于普通对象，解包类型是对象本身
 * type Example3 = UnwrapWatchSource<{ a: number }>; // { a: number }
 * 
 * // 对于基本类型，类型就是基本类型本身
 * type Example4 = UnwrapWatchSource<number>; // number
 */
export type UnwrapWatchSource<T> = T extends BaseWatchSource<infer V>
  ? V // 对于 Ref<V>, ComputedRef<V>, 或 () => V，解包类型是 V
  : T extends object
  ? T // 对于普通对象，解包类型是对象本身
  : T; // 对于基本类型，类型就是基本类型本身

/**
 * 将监听源元组映射到其解包值类型的类型辅助函数
 * 
 * @description 将监听源元组转换为解包值类型的元组
 * 
 * @template T - 监听源元组类型
 * 
 * @example
 * // 从 [Ref<number>, () => string] 到 [number, string]
 * type Example = UnwrapWatchSources<[Ref<number>, () => string]>; // [number, string]
 */
export type UnwrapWatchSources<T> = {
  -readonly [K in keyof T]: UnwrapWatchSource<T[K]>
};