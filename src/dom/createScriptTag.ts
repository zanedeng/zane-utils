

export interface CreateScriptTagOptions {
  document?: Document
  /**
   * 控制脚本是否应立即加载。
   * 若设置为 `false`，脚本可能不会立刻插入文档流中，依据其他配置决定何时加载。
   *
   * @default true
   * @property {boolean} [immediate=true]
   */
  immediate?: boolean

  /**
   * 指定 `<script>` 标签的 `type` 属性，用于指定脚本语言类型。
   *
   * @default 'text/javascript'
   * @property {string} [type='text/javascript']
   */
  type?: string

  /**
   * 是否在 `<script>` 标签上添加 `async` 特性，指示脚本执行不应阻塞文档解析。
   *
   * @property {boolean} [async]
   */
  async?: boolean

  /**
   * 是否在 `<script>` 标签上添加 `defer` 特性，指示脚本应在文档解析完成后（但在 `DOMContentLoaded` 事件触发前）执行。
   *
   * @property {boolean} [defer]
   */
  defer?: boolean

  /**
   * 指定 `<script>` 标签的 `crossorigin` 特性，用于设置跨域资源共享策略。
   *
   * @property {'anonymous' | 'use-credentials'} [crossOrigin]
   */
  crossOrigin?: 'anonymous' | 'use-credentials'

  /**
   * 自定义 `<script>` 标签上的附加属性集合。
   * 键为属性名，值为属性值。
   *
   * @property {Record<string, string>} [attrs]
   */
  attrs?: Record<string, string>
}

/**
 * 创建并加载一个 script 标签，支持 Promise 化加载和资源管理
 * 
 * 此函数用于动态创建和加载外部 JavaScript 脚本。它提供了丰富的配置选项和生命周期回调，
 * 支持异步加载、跨域设置、自定义属性等，并能够避免重复加载相同的脚本资源。
 * 
 * 主要特性：
 * 1. 智能防重：自动检查相同 src 的 script 标签是否已存在
 * 2. Promise 接口：返回 Promise 便于异步处理
 * 3. 生命周期管理：提供加载完成回调，支持手动加载和卸载
 * 4. 灵活的配置：支持 async、defer、crossOrigin 等标准属性
 * 5. 自定义属性：可以通过 attrs 参数设置任意属性
 * 
 * @category DOM
 * @since 1.0.0
 * 
 * @example
 * // 基础用法：加载一个脚本
 * const script = createScriptTag('https://example.com/script.js', (el) => {
 *   console.log('脚本加载完成', el);
 * });
 * 
 * @example
 * // 使用 Promise 处理加载
 * const script = createScriptTag('https://example.com/script.js');
 * script.load().then(el => {
 *   console.log('脚本加载完成', el);
 * }).catch(error => {
 *   console.error('脚本加载失败', error);
 * });
 * 
 * @example
 * // 带配置的复杂用法
 * const script = createScriptTag('https://example.com/script.js', console.log, {
 *   async: true,
 *   defer: false,
 *   crossOrigin: 'anonymous',
 *   attrs: {
 *     'data-app': 'myApp',
 *     'id': 'my-script'
 *   }
 * });
 * 
 * @param {string} src - 脚本的 URL 地址
 * @param {(el: HTMLScriptElement) => void} [onLoaded=noop] - 脚本加载成功后的回调函数
 * @param {CreateScriptTagOptions} [options={}] - 创建脚本的配置选项
 * @returns {Object} 返回包含 scriptTag、load 和 unload 方法的对象
 * 
 * @see HTMLScriptElement - HTML 脚本元素接口
 * @see https://developer.mozilla.org/en-US/docs/Web/API/HTMLScriptElement
 */
export function createScriptTag(
  src: string,
  onLoaded: (el: HTMLScriptElement) => void = () => {},
  options: CreateScriptTagOptions = {}
) {
  const doc = window.document
  // 解构配置选项，设置默认值
  const {
    immediate = true,        // 是否立即加载，默认为 true
    type = 'text/javascript',// 脚本类型，默认为 'text/javascript'
    async,                   // 异步加载，可选
    crossOrigin,             // 跨域设置，可选
    defer = true,            // 延迟加载，默认为 true
    document = doc,                // 文档对象，默认为全局 document
    attrs = {},              // 自定义属性，默认为空对象
  } = options

  let scriptTag: HTMLScriptElement | null = null  // 存储创建的 script 标签引用

  let _promise: Promise<HTMLScriptElement | boolean> | null = null  // 存储加载 Promise

  // 核心加载函数，返回一个 Promise
  const loadScript = (
    waitForScriptLoad: boolean  // 是否等待脚本加载完成
  ): Promise<HTMLScriptElement | boolean> =>
    new Promise((resolve, reject) => {
      // 辅助函数：解析并返回 script 元素
      const resolveWithElement = (el: HTMLScriptElement) => {
        scriptTag = el  // 存储引用
        resolve(el)     // 解析 Promise
        return el
      }

      // 如果没有文档对象，直接返回 false
      if (!document) {
        resolve(false)
        return
      }

      let shouldAppend = false  // 标记是否需要添加到文档中

      // 检查是否已存在相同 src 的 script 标签
      let el = document.querySelector<HTMLScriptElement>(`script[src="${src}"]`)

      // 如果不存在，创建新的 script 标签
      if (!el) {
        el = document.createElement('script')
        el.type = type
        el.src = src
        el.defer = defer

        // 设置可选属性
        if (async) el.async = async
        if (crossOrigin) el.crossOrigin = crossOrigin

        // 设置自定义属性
        Object.entries(attrs).forEach(([name, value]) =>
          el?.setAttribute(name, value)
        )

        shouldAppend = true  // 标记需要添加到文档
      } else if (el.hasAttribute('data-loaded')) {
        // 如果已存在且已加载完成，直接返回该元素
        resolveWithElement(el)
      }

      // 添加错误和中断事件监听
      el.addEventListener('error', (event) => reject(event))
      el.addEventListener('abort', (event) => reject(event))
      
      // 添加加载成功事件监听
      el.addEventListener('load', () => {
        el!.setAttribute('data-loaded', 'true')  // 标记已加载

        onLoaded(el!)  // 调用回调函数
        resolveWithElement(el!)  // 解析 Promise
      })

      // 如果需要添加到文档，则添加到 head 中
      if (shouldAppend) el = document.head.appendChild(el)

      // 如果不等待脚本加载完成，立即解析
      if (!waitForScriptLoad) resolveWithElement(el)
    })

  // 暴露的加载方法，支持控制是否等待脚本加载完成
  const load = (
    waitForScriptLoad = true  // 默认等待脚本加载完成
  ): Promise<HTMLScriptElement | boolean> => {
    // 如果已有 Promise，直接返回（避免重复创建）
    if (!_promise) _promise = loadScript(waitForScriptLoad)
    return _promise
  }

  // 卸载脚本的方法
  const unload = () => {
    if (!document) return

    _promise = null  // 清除 Promise
    if (scriptTag) scriptTag = null  // 清除引用

    // 查找并移除 script 标签
    const el = document.querySelector<HTMLScriptElement>(`script[src="${src}"]`)
    if (el) document.head.removeChild(el)
  }

  // 如果配置了立即加载，则立即开始加载
  if (immediate) load()

  // 返回接口对象
  return { scriptTag, load, unload }
}