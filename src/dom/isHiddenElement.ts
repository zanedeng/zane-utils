/**
 * 判断元素是否被隐藏
 * 
 * 此函数通过检查元素及其祖先元素的 CSS 属性来判断元素是否被隐藏。
 * 它首先检查元素自身的 visibility 属性是否为 'hidden'，然后逐级向上检查父元素，
 * 直到遇到指定的容器元素或根元素，检查是否有 display: none 的设置。
 * 
 * 注意：此函数只检查 visibility: hidden 和 display: none 这两种隐藏方式，
 * 不检查 opacity: 0、尺寸为 0 或通过其他方式隐藏的情况。
 * 同时，函数假设容器元素本身是可见的，如果容器元素被隐藏，结果可能不准确。
 * 
 * @category DOM
 * @since 1.0.0
 * 
 * @example
 * // 检查元素是否被隐藏
 * const element = document.getElementById('myElement');
 * const container = document.getElementById('container');
 * const hidden = isHidden(element, container);
 * console.log(hidden); // true 或 false
 * 
 * @example
 * // 在可见性检测中使用
 * const elements = document.querySelectorAll('.item');
 * const visibleElements = Array.from(elements).filter(el => 
 *   !isHidden(el, document.body)
 * );
 * 
 * @param {HTMLElement} element - 需要检查的目标元素
 * @param {HTMLElement} container - 参考容器元素，向上检查的终止点
 * @returns {boolean} 如果元素被隐藏则返回 true，否则返回 false
 * 
 * @see getVisibleElement - 获取可见元素的函数
 * @see getComputedStyle - 获取元素计算后的样式
 * @see https://developer.mozilla.org/en-US/docs/Web/CSS/visibility
 * @see https://developer.mozilla.org/en-US/docs/Web/CSS/display
 */
export const isHiddenElement = (element: HTMLElement, container?: HTMLElement) => {
  // 1. 首先检查元素自身的 visibility 属性
  // visibility: hidden 会使元素不可见但保留布局空间
  if (getComputedStyle(element).visibility === 'hidden') return true;

  // 2. 从目标元素开始，逐级向上检查父元素
  let currentElement: HTMLElement | null = element;
  while (currentElement) {
    // 如果遇到容器元素（且不是隐藏的），停止检查并返回 false
    // 注意：这里假设容器元素是可见的，如果容器元素本身被隐藏，结果可能不准确
    if (container && currentElement === container) return false;
    
    // 检查当前元素是否有 display: none 设置
    // display: none 会使元素完全从渲染树中移除，不占据布局空间
    if (getComputedStyle(currentElement).display === 'none') return true;
    
    // 继续向上检查父元素
    currentElement = currentElement.parentElement;
  }

  // 3. 如果检查到根元素都没有发现 display: none，则返回 false
  return false;
};