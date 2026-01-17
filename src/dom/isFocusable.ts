/**
 * 检测 HTMLElement 元素是否可聚焦（可通过 Tab 键导航或通过 .focus() 方法聚焦）
 * 
 * 此函数根据 WAI-ARIA 标准和 HTML 规范，综合考虑多种因素来判断元素是否可聚焦：
 * 1. 检查 tabIndex 属性（正数、0 和负数具有不同含义）
 * 2. 检查 disabled 和 aria-disabled 属性
 * 3. 根据元素标签名进行特定规则检查
 * 4. 考虑元素的特殊状态和属性（如 type="hidden" 的 input）
 * 
 * 注意：此函数主要用于检测元素是否可以通过键盘 Tab 键导航聚焦，或者通过编程方式聚焦。
 * 不同的元素类型有不同的默认焦点行为，此函数封装了这些复杂规则。
 * 
 * @category DOM
 * @since 1.0.0
 * 
 * @example
 * // 检测按钮是否可聚焦
 * const button = document.querySelector('button');
 * console.log(isFocusable(button)); // true
 * 
 * @example
 * // 检测带有 tabindex 的元素
 * const div = document.createElement('div');
 * div.setAttribute('tabindex', '0');
 * console.log(isFocusable(div)); // true
 * 
 * @example
 * // 检测禁用状态的元素
 * const input = document.querySelector('input[disabled]');
 * console.log(isFocusable(input)); // false
 * 
 * @param {HTMLElement} element - 需要检测的 HTML 元素
 * @returns {boolean} 如果元素可聚焦则返回 true，否则返回 false
 * 
 * @see tabIndex - HTML 元素的 tabindex 属性
 * @see focusElement - 安全聚焦元素的函数
 * @see isHTMLElement - 检测是否为 HTML 元素的函数
 * @see https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/tabIndex
 * @see https://www.w3.org/TR/html51/editing.html#sequential-focus-navigation-and-the-tabindex-attribute
 */
export const isFocusable = (element: HTMLElement): boolean => {
  // 1. 首先检查 tabIndex 属性
  // tabIndex > 0: 元素可以通过 Tab 键导航聚焦，且按 tabIndex 值顺序聚焦
  // tabIndex === 0: 元素可以通过 Tab 键导航聚焦，按默认顺序聚焦
  // tabIndex < 0: 元素不可通过 Tab 键导航聚焦，但可以通过编程方式聚焦
  // tabIndex === 0 且显式设置了 tabIndex 属性（不是默认值），按 0 处理
  if (
    element.tabIndex > 0 ||
    (element.tabIndex === 0 && element.getAttribute('tabIndex') !== null)
  ) {
    return true;
  }
  
  // 2. 排除不可聚焦的情况
  // tabIndex < 0: 明确设置为不可通过 Tab 键导航聚焦
  // disabled 属性: 元素被禁用
  // aria-disabled="true": 通过 ARIA 属性禁用，即使元素本身没有 disabled 属性
  if (
    element.tabIndex < 0 ||
    element.hasAttribute('disabled') ||
    element.getAttribute('aria-disabled') === 'true'
  ) {
    return false;
  }

  // 3. 根据元素标签名进行特定规则检查
  switch (element.nodeName) {
    case 'A': {
      // 锚点元素：必须有 href 属性，且 rel 属性不为 'ignore' 时才可聚焦
      // 使用类型断言以获得更精确的类型信息和 IDE 提示
      return (
        !!(element as HTMLAnchorElement).href &&
        (element as HTMLAnchorElement).rel !== 'ignore'
      );
    }
    case 'BUTTON':
    case 'SELECT':
    case 'TEXTAREA': {
      // 按钮、选择框和文本域默认可聚焦
      return true;
    }
    case 'INPUT': {
      // 输入框：除 hidden 和 file 类型外，其他类型默认可聚焦
      return !(
        (element as HTMLInputElement).type === 'hidden' ||
        (element as HTMLInputElement).type === 'file'
      );
    }
    default: {
      // 其他元素类型默认不可聚焦
      return false;
    }
  }
};