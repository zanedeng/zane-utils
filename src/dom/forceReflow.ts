/**
 * 强制浏览器进行重排（reflow），用于触发样式计算和布局更新
 * 
 * 此函数通过读取一个会触发浏览器重新计算布局的属性（offsetHeight），强制浏览器立即进行重排。
 * 这在某些需要确保 DOM 或样式更改立即生效的场景中非常有用，特别是在动画和过渡开始前。
 * 
 * 注意：强制重排是一个性能敏感的操作，应谨慎使用。频繁调用可能导致性能问题。
 * 通常用于解决浏览器渲染时机的问题，如在修改样式后立即获取最新的布局信息。
 * 
 * @category DOM
 * @since 1.0.0
 * 
 * @example
 * // 在动画开始前强制重排，确保样式更新
 * element.style.transform = 'translateX(100px)';
 * forceReflow(); // 强制重排，确保 transform 样式生效
 * element.style.transition = 'transform 0.3s';
 * 
 * @example
 * // 在测量元素尺寸前强制重排，确保获取最新值
 * forceReflow();
 * const height = element.offsetHeight;
 * const width = element.offsetWidth;
 * 
 * @returns {number} 返回 document.body.offsetHeight 的值，这个返回值通常不重要
 * 
 * @see offsetHeight - 触发重排的只读属性
 * @see nextFrame - 下一帧执行函数，用于延迟操作
 * @see https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/offsetHeight
 * @see https://gist.github.com/paulirish/5d52fb081b3570c81e3a - 关于强制重排的详细说明
 */
export function forceReflow(): number {
  // 读取 document.body.offsetHeight 会强制浏览器计算布局
  // 因为 offsetHeight 是一个需要最新布局信息的只读属性
  // 任何对布局敏感的属性的读取都可能触发重排
  return document.body.offsetHeight;
}