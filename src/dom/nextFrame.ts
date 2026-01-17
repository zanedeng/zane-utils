/**
 * 在下一帧执行回调函数，使用双requestAnimationFrame确保回调在浏览器下一渲染帧执行
 * 
 * 此函数通过嵌套两个requestAnimationFrame调用，确保回调函数在当前执行栈完成、
 * 样式计算和布局计算都完成后执行，适合用于需要等待DOM更新完成的场景。
 * 
 * @example
 * // 在下一帧获取元素的最新样式
 * nextFrame(() => {
 *   const element = document.getElementById('myElement');
 *   console.log(element.getBoundingClientRect());
 * });
 * 
 * @param {() => void} cb - 需要在下一帧执行的回调函数
 * @returns {void}
 */
export function nextFrame(cb: () => void) {
  // 第一层requestAnimationFrame：等待当前帧的渲染任务完成
  requestAnimationFrame(() => {
    // 第二层requestAnimationFrame：确保在浏览器下一渲染帧开始时执行回调
    // 这样可以确保DOM更新、样式计算等已经完成
    requestAnimationFrame(cb);
  });
}