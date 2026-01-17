/**
 * 定义创建样式标签的选项接口
 * 
 * 此接口用于配置动态创建和加载样式标签的行为，包括是否立即加载、DOM ID 设置以及文档上下文。
 * 继承自 `ConfigurableDocument` 接口以支持自定义文档对象。
 * 
 * @interface CreateStyleTagOptions
 * @property {boolean} [immediate=true] - 是否立即加载样式，默认为 true
 * @property {string} [id] - 样式标签的 DOM ID，不指定时自动生成递增 ID
 * @property {Document} [document] - 目标文档对象，默认使用全局 document
 * 
 * @since 1.0.0
 */
export interface CreateStyleTagOptions {
  document?: Document
  immediate?: boolean
  id?: string
}

/**
 * 定义 createStyleTag 函数返回的对象结构
 * 
 * 此接口描述了动态创建样式标签后返回的控制对象，包含样式信息和控制方法。
 * 通过这个对象可以管理样式的加载、卸载状态，并执行相关操作。
 * 
 * @interface CreateStyleTagReturn
 * @property {string} id - 样式标签的唯一 ID
 * @property {string} css - 注入的样式内容
 * @property {Readonly<boolean>} isLoaded - 只读属性，指示样式是否已加载到文档中
 * @property {() => void} load - 加载样式到文档的方法
 * @property {() => void} unload - 从文档卸载样式的方法
 * 
 * @since 1.0.0
 */
export interface CreateStyleTagReturn {
  id: string
  css: string
  isLoaded: Readonly<boolean>
  load: () => void
  unload: () => void
}

/**
 * 全局 ID 计数器，用于生成唯一的样式标签 ID
 * 
 * 这是一个模块内部的私有变量，每次创建样式标签时自动递增。
 * 用于生成形如 `zane_1`、`zane_2` 的唯一标识符，避免 ID 冲突。
 * 
 * @constant _id
 * @type {number}
 * @default 0
 * @private
 */
let _id = 0

/**
 * 动态创建并管理 `<style>` 标签，用于向文档中注入 CSS 样式
 * 
 * 此函数用于在运行时动态创建样式标签并注入 CSS 样式。它提供完整的生命周期管理，
 * 包括样式加载、卸载、状态跟踪等。通过返回的对象可以控制样式的加载和移除。
 * 
 * 主要特性：
 * 1. 自动生成唯一 ID，避免样式冲突
 * 2. 支持延迟加载和立即加载两种模式
 * 3. 提供样式加载状态的跟踪
 * 4. 支持样式的动态加载和卸载
 * 5. 可跨文档（iframe）使用
 * 
 * @category DOM
 * @since 1.0.0
 * 
 * @example
 * // 创建并立即加载样式
 * const style = createStyleTag(`
 *   .custom-style {
 *     color: red;
 *     font-weight: bold;
 *   }
 * `);
 * 
 * @example
 * // 延迟加载样式
 * const style = createStyleTag('.btn { background: blue; }', {
 *   immediate: false,
 *   id: 'custom-button-styles'
 * });
 * 
 * // 在需要时手动加载
 * style.load();
 * 
 * @example
 * // 管理样式生命周期
 * const style = createStyleTag(cssContent);
 * 
 * // 检查加载状态
 * console.log(style.isLoaded); // true
 * 
 * // 卸载样式
 * style.unload();
 * 
 * @param {string} css - 要注入的 CSS 样式字符串
 * @param {CreateStyleTagOptions} [options={}] - 创建样式标签的配置选项
 * @returns {CreateStyleTagReturn} 返回一个包含样式信息和控制方法的对象
 * 
 * @see createScriptTag - 创建脚本标签的类似函数
 * @see HTMLStyleElement - HTML 样式元素接口
 * @see ConfigurableDocument - 可配置文档接口
 * @see https://developer.mozilla.org/en-US/docs/Web/API/HTMLStyleElement
 */
export function createStyleTag(
  css: string,
  options: CreateStyleTagOptions = {}
): CreateStyleTagReturn {
  // 初始化加载状态标志，用于跟踪样式是否已成功加载到文档中
  let isLoaded = false

  // 解构并获取选项参数，设置默认值
  const {
    immediate = true,           // 默认立即加载样式
    id = `zane_${++_id}`,        // 生成唯一ID，格式为 zane_1, zane_2...
    document = window.document, // 目标文档对象，默认为全局 document
  } = options

  /**
   * 加载样式到文档中
   * 
   * 如果样式标签已存在则复用，否则创建新的 `<style>` 元素。
   * 将 CSS 样式注入到元素中并添加到文档的 `<head>` 部分。
   */
  const load = () => {
    // 检查文档对象是否存在（处理非浏览器环境）
    if (!document) return

    // 尝试获取已存在的样式标签，或创建新的样式元素
    const el = (document.getElementById(id) ||
      document.createElement('style')) as HTMLStyleElement
    
    // 设置样式标签的属性
    el.type = 'text/css'  // MIME 类型，现代浏览器中可选但建议保留
    el.id = id           // 设置唯一标识符
    el.innerText = css   // 注入 CSS 样式内容
    
    // 将样式标签添加到文档的 head 中
    document.head.appendChild(el)
    
    // 设置加载完成回调，更新状态
    el.onload = () => {
      isLoaded = true
    }
  }

  /**
   * 从文档中卸载样式
   * 
   * 移除对应的 `<style>` 元素，清理样式效果。
   * 仅在样式已加载时才执行卸载操作。
   */
  const unload = () => {
    // 检查文档对象和加载状态
    if (!document || !isLoaded) return

    // 从文档中移除样式标签
    document.head.removeChild(document.getElementById(id) as HTMLStyleElement)
    
    // 重置加载状态
    isLoaded = false
  }

  // 如果配置为立即加载，则在函数调用时立即加载样式
  if (immediate) load()

  // 返回控制对象，包含样式信息和操作方法
  return {
    id,           // 样式标签的唯一 ID
    css,          // 注入的 CSS 样式内容
    isLoaded: isLoaded as Readonly<boolean>, // 只读的加载状态
    load,         // 加载样式的方法
    unload,       // 卸载样式的方法
  }
}