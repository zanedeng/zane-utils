/**
 * 深度克隆元素的配置选项接口
 * 
 * 用于配置深度克隆元素时的具体行为，可以控制是否克隆属性、事件、样式以及子元素等。
 * 
 * @interface DeepCloneOptions
 * @since 1.0.0
 */
export interface DeepCloneOptions {
  /**
   * 是否克隆元素属性
   * @default true
   */
  cloneAttributes?: boolean;
  
  /**
   * 是否克隆元素事件监听器
   * @default true
   */
  cloneEvents?: boolean;
  
  /**
   * 是否克隆元素样式（包括内联样式和计算样式）
   * @default true
   */
  cloneStyles?: boolean;
  
  /**
   * 是否递归深度克隆子元素
   * @default true
   */
  deepCloneChildren?: boolean;
}

/**
 * 深度克隆 DOM 元素，支持克隆样式、属性、事件监听器和子元素
 * 
 * 此函数提供了一个比标准 `cloneNode` 方法更强大的元素克隆功能，可以克隆元素的样式、属性、
 * 事件监听器以及递归克隆子元素。这对于需要创建完全相同的DOM副本的场景非常有用，例如：
 * 拖拽预览、模板克隆、DOM操作库等。
 * 
 * 注意：由于浏览器安全限制，某些属性（如跨域资源的计算样式）可能无法完全复制。
 * 克隆事件监听器仅适用于内联事件属性（如 onclick），不适用于通过 addEventListener 添加的事件。
 * 
 * @category DOM
 * @since 1.0.0
 * 
 * @example
 * // 完全克隆一个元素，包括样式、属性、事件和子元素
 * const original = document.getElementById('original');
 * const cloned = deepCloneElement(original, {
 *   cloneAttributes: true,
 *   cloneEvents: true,
 *   cloneStyles: true,
 *   deepCloneChildren: true,
 * });
 * document.body.appendChild(cloned);
 * 
 * @example
 * // 仅克隆元素结构和内联样式，不克隆事件和计算样式
 * const minimalClone = deepCloneElement(element, {
 *   cloneAttributes: false,
 *   cloneEvents: false,
 *   cloneStyles: true,
 *   deepCloneChildren: true,
 * });
 * 
 * @template T - 元素类型，必须是 HTMLElement 或其子类
 * @param {T} element - 需要克隆的源 DOM 元素
 * @param {DeepCloneOptions} [options={}] - 克隆配置选项
 * @returns {T} 深度克隆后的新元素
 * 
 * @see cloneNode - 原生 DOM 克隆方法
 * @see dangerouslySetInnerHTML - 设置元素 HTML 内容的函数
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Node/cloneNode
 */
export function deepCloneElement<T extends HTMLElement>(
  element: T,
  options: DeepCloneOptions = {},
): T {
  // 解构配置选项，设置默认值
  const {
    cloneAttributes = true,
    cloneEvents = true,
    cloneStyles = true,
    deepCloneChildren = true,
  } = options;

  // 1. 克隆元素本身（包括属性和子元素）
  // 使用原生的 cloneNode 方法作为基础克隆，deepCloneChildren 控制是否深度克隆子元素
  const clone = element.cloneNode(deepCloneChildren) as T;

  // 2. 克隆样式
  if (cloneStyles) {
    // 2.1. 克隆内联样式
    const sourceStyle = element.style;
    const targetStyle = clone.style;

    // 遍历源元素的所有内联样式属性
    for (let i = 0; i < sourceStyle.length; i++) {
      const propertyName = sourceStyle[i];
      const propertyValue = sourceStyle.getPropertyValue(propertyName);
      const priority = sourceStyle.getPropertyPriority(propertyName);

      // 将样式属性和优先级复制到克隆元素
      targetStyle.setProperty(propertyName, propertyValue, priority);
    }

    // 2.2. 克隆计算样式（需要处理跨域限制）
    try {
      const computedStyle = window.getComputedStyle(element);

      // 获取所有计算样式属性
      for (let i = 0; i < computedStyle.length; i++) {
        const propertyName = computedStyle[i];

        // 过滤掉浏览器前缀和只读属性
        if (
          !propertyName.startsWith('-webkit-') &&
          !propertyName.startsWith('-moz-') &&
          !propertyName.startsWith('-ms-') &&
          !propertyName.startsWith('-o-')
        ) {
          const value = computedStyle.getPropertyValue(propertyName);

          // 只设置与默认值不同的样式
          if (value && value !== '' && value !== 'none') {
            clone.style.setProperty(propertyName, value);
          }
        }
      }
    } catch (error) {
      // 如果发生错误（通常是跨域元素），发出警告但继续执行
      console.warn('无法复制计算样式（可能是跨域元素）:', error);
    }
  }

  // 3. 克隆自定义属性和 dataset
  if (cloneAttributes) {
    // 3.1. 克隆标准属性
    for (let i = 0; i < element.attributes.length; i++) {
      const attr = element.attributes[i];

      // 跳过一些特殊属性（如 style 和 id），避免重复或冲突
      if (attr.name !== 'style' && attr.name !== 'id') {
        clone.setAttribute(attr.name, attr.value);
      }
    }

    // 3.2. 复制 dataset
    if (element.dataset) {
      Object.keys(element.dataset).forEach((key) => {
        clone.dataset[key] = element.dataset[key];
      });
    }

    // 3.3. 克隆自定义属性（非标准属性）
    for (const key in element) {
      // 检查是否是自定义属性（以 data- 开头或非标准属性）
      if (
        key.startsWith('data-') ||
        (!(key in HTMLElement.prototype) &&
          typeof element[key] !== 'function' &&
          key !== 'style' &&
          key !== 'classList')
      ) {
        try {
          clone[key] = element[key];
        } catch {
          // 有些属性可能是只读的，忽略错误
        }
      }
    }
  }

  // 4. 克隆事件监听器
  if (cloneEvents) {
    // 复制内联事件属性（如 onclick, onchange 等）
    // 注意：这只克隆内联事件处理器，不克隆通过 addEventListener 添加的事件
    for (const key in element) {
      if (key.startsWith('on') && typeof element[key] === 'function') {
        clone[key] = element[key];
      }
    }
  }

  // 5. 递归克隆子元素（如果启用且元素有子元素）
  if (deepCloneChildren && element.children.length > 0) {
    for (let i = 0; i < element.children.length; i++) {
      // 递归调用 deepCloneElement 处理每个子元素
      deepCloneElement(element.children[i] as HTMLElement, options);
    }
  }

  return clone;
}