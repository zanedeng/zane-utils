import { AnimationType, getTransitionInfo } from "./getTransitionInfo";

/**
 * 等待元素过渡或动画结束
 * 监听元素的transitionend或animationend事件，并在所有属性变化完成后执行回调
 * 提供防过时机制和后备超时，确保回调最终会被执行
 * 
 * @param {HTMLElement & { _endId?: number }} el - 目标元素，包含自定义的_endId属性用于防过时
 * @param {AnimationType | undefined} expectedType - 期望的动画类型：'transition'、'animation'或undefined（自动检测）
 * @param {null | number} explicitTimeout - 明确的超时时间（毫秒），如果提供则忽略CSS检测
 * @param {() => void} resolve - 过渡/动画结束后执行的回调函数
 * @returns {void}
 * 
 * @example
 * // 等待过渡结束
 * whenTransitionEnds(element, 'transition', null, () => {
 *   console.log('过渡结束')
 * })
 * 
 * @example
 * // 使用明确超时时间
 * whenTransitionEnds(element, undefined, 500, () => {
 *   console.log('500ms后执行')
 * })
 * 
 * @see getTransitionInfo - 用于获取元素过渡/动画信息的辅助函数
 */
export function whenTransitionEnds(
  el: HTMLElement & { _endId?: number },
  expectedType: AnimationType | undefined,
  explicitTimeout: null | number,
  resolve: () => void,
) {
  // 为元素创建唯一标识符，用于防止过期的回调函数执行
  // 每次调用此函数都会递增_endId，确保只有最新调用的回调会被执行
  const id = (el._endId = (el._endId || 0) + 1);
  
  // 创建一个包装函数，只在当前id匹配时才执行resolve回调
  // 这可以防止多个异步回调同时存在时，旧的、过期的回调被执行
  const resolveIfNotStale = () => {
    if (id === el._endId) resolve();
  };

  // 如果提供了明确的超时时间，则直接使用setTimeout，无需检测CSS过渡/动画
  if (explicitTimeout !== null) {
    setTimeout(resolveIfNotStale, explicitTimeout);
    return;
  }

  // 获取元素的过渡/动画信息（包括类型、属性数量、超时时间）
  const { propCount, timeout, type } = getTransitionInfo(el, expectedType);
  
  // 如果没有检测到有效的过渡或动画，立即执行回调
  if (!type) {
    resolve();
    return;
  }

  // 根据类型确定要监听的事件名称：transitionend 或 animationend
  const endEvent = `${type}end`;
  
  // 计数器：记录已经接收到的事件数量，需要达到propCount才算全部完成
  let ended = 0;
  
  // 结束处理函数：移除事件监听并执行回调
  const end = () => {
    el.removeEventListener(endEvent, onEnd);
    resolveIfNotStale();
  };
  
  // 事件监听函数：检查事件目标是否为当前元素，并统计已结束的属性数量
  const onEnd = (e: Event) => {
    // 确保事件来自当前元素（防止事件冒泡的影响）
    if (e.target === el && ++ended >= propCount) {
      // 当所有属性都完成过渡/动画时，调用结束函数
      end();
    }
  };

  // 设置后备超时：在理论超时时间+1毫秒后强制结束
  // 这可以防止CSS事件没有被触发（某些浏览器可能不会触发事件）
  setTimeout(() => {
    // 如果事件还没有全部触发，强制结束
    if (ended < propCount) end();
  }, timeout + 1);

  // 添加事件监听器，监听transitionend或animationend事件
  el.addEventListener(endEvent, onEnd);
}