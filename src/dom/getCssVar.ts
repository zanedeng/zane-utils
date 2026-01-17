/**
 * 获取 CSS 自定义属性（CSS 变量）的值，支持内联样式和计算样式两种模式
 * 
 * 此函数用于从指定 DOM 元素中获取 CSS 自定义属性（CSS 变量）的值。
 * 提供两种获取模式：
 * 1. 'inline'：仅从元素的内联样式中获取 CSS 变量值（通过 style 属性设置）
 * 2. 'computed'：从元素的所有计算样式中获取 CSS 变量值（包括样式表、内联样式和继承值）
 * 
 * 默认使用 'computed' 模式，因为它能获取到实际的、最终生效的 CSS 变量值，
 * 包括通过样式表、内联样式以及从父元素继承的值。
 * 
 * @category CSS
 * @since 1.2.0
 * 
 * @example
 * // 获取计算后的 CSS 变量值（默认模式，包括所有来源）
 * const primaryColor = getCssVar('--primary-color');
 * console.log(primaryColor); // "#007bff"（如果定义了）
 * 
 * @example
 * // 仅获取内联样式中的 CSS 变量值
 * const inlineValue = getCssVar('--custom-prop', element, 'inline');
 * 
 * @example
 * // 从指定元素获取 CSS 变量
 * const element = document.getElementById('myElement');
 * const customValue = getCssVar('--custom-property', element);
 * 
 * @param {string} prop - CSS 自定义属性名（以 '--' 开头，如 '--primary-color'）
 * @param {HTMLElement} [dom=document.documentElement] - 要获取 CSS 变量的 DOM 元素，默认为文档根元素
 * @param {'inline' | 'computed'} [mode='computed'] - 获取模式：'inline' 仅内联样式，'computed' 计算样式
 * @returns {string} CSS 变量的值，如果变量不存在则返回空字符串
 * 
 * @see getCssVarComputed - 获取计算样式 CSS 变量的专用函数
 * @see setCssVar - 设置 CSS 变量的函数（如有）
 * @see getComputedStyle - 获取元素计算样式的方法
 * @see style.getPropertyValue - 获取内联样式属性值的方法
 * @see https://developer.mozilla.org/en-US/docs/Web/CSS/--*
 * @see https://developer.mozilla.org/en-US/docs/Web/API/CSSStyleDeclaration/getPropertyValue
 */
export function getCssVar(
  prop: string,
  dom: HTMLElement = document.documentElement,
  mode: 'inline' | 'computed' = 'computed'
) {
  // 根据模式选择不同的获取方式
  if (mode === 'inline') {
    // 仅从元素的内联样式中获取 CSS 变量值
    // 这种方法只能获取到通过 style 属性直接设置的 CSS 变量
    return dom.style.getPropertyValue(prop);
  } else {
    // 从元素的计算样式中获取 CSS 变量值
    // 这种方法能获取到所有来源（样式表、内联样式、继承）的 CSS 变量值
    return getComputedStyle(dom).getPropertyValue(prop);
  }
}

/**
 * 获取 CSS 自定义属性（CSS 变量）的计算值
 * 
 * 此函数专门用于获取指定 DOM 元素上 CSS 自定义属性的计算值。
 * 它会获取所有来源（样式表、内联样式、继承）的 CSS 变量值，返回实际生效的值。
 * 
 * 这是获取 CSS 变量值的推荐方式，因为它能反映变量在当前元素上的最终值。
 * 
 * @category CSS
 * @since 1.1.0
 * 
 * @example
 * // 获取计算后的 CSS 变量值
 * const primaryColor = getCssVarComputed('--primary-color');
 * console.log(primaryColor); // "#007bff"
 * 
 * @example
 * // 从指定元素获取 CSS 变量
 * const element = document.getElementById('myElement');
 * const spacing = getCssVarComputed('--spacing-large', element);
 * 
 * @param {string} prop - CSS 自定义属性名（以 '--' 开头，如 '--primary-color'）
 * @param {HTMLElement} [dom=document.documentElement] - 要获取 CSS 变量的 DOM 元素，默认为文档根元素
 * @returns {string} CSS 变量的计算值，如果变量不存在则返回空字符串
 * 
 * @see getCssVar - 支持多种模式的 CSS 变量获取函数
 * @see getComputedStyle - 获取元素计算样式的方法
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Window/getComputedStyle
 */
export function getCssVarComputed(
  prop: string,
  dom: HTMLElement = document.documentElement
): string {
  // 使用 getComputedStyle 获取元素的所有计算样式
  // 然后使用 getPropertyValue 获取 CSS 变量的最终计算值
  return getComputedStyle(dom).getPropertyValue(prop);
}