import { getTransitionTimeout } from "./getTransitionTimeout";

export type AnimationType = 'animation' | 'transition';

export type AnimationProperties = 'Delay' | 'Duration';

export const TRANSITION = 'transition';

export const ANIMATION = 'animation';

export type CSSTransitionInfo = {
  hasTransform: boolean;
  propCount: number;
  timeout: number;
  type: AnimationType | null;
};

export type StylePropertiesKey =
  | `${AnimationType}${AnimationProperties}`
  | `${typeof TRANSITION}Property`;

/**
 * 获取元素的CSS过渡和动画信息
 * 分析元素的CSS过渡(transition)和动画(animation)属性，计算超时时间和相关元数据
 * 
 * @param {Element} el - 要分析的目标DOM元素
 * @param {AnimationType} [expectedType] - 预期的动画类型（可选），如果指定则只计算该类型的超时时间
 * @returns {CSSTransitionInfo} 包含过渡/动画信息的对象
 * @property {boolean} hasTransform - 是否包含transform属性的过渡
 * @property {number} propCount - 过渡/动画的属性数量
 * @property {number} timeout - 最大超时时间（毫秒）
 * @property {AnimationType | null} type - 动画类型：'transition'、'animation'或null
 * 
 * @example
 * // 获取元素的所有过渡/动画信息
 * const info = getTransitionInfo(document.getElementById('myElement'))
 * 
 * @example
 * // 只获取过渡(transition)信息
 * const transitionInfo = getTransitionInfo(element, 'transition')
 * 
 * @see getTimeout - 假设存在的辅助函数，用于计算过渡/动画的超时时间
 */
export function getTransitionInfo(
  el: Element,
  expectedType?: AnimationType,
): CSSTransitionInfo {
  // 获取元素的计算样式，包含所有CSS属性
  // 类型断言为Pick<CSSStyleDeclaration, StylePropertiesKey>，仅包含需要的属性
  const styles = window.getComputedStyle(el) as Pick<
    CSSStyleDeclaration,
    StylePropertiesKey
  >;
  
  // 辅助函数：获取样式属性并将其分割为数组
  // 样式属性值通常是逗号分隔的列表（如："all 0.3s, opacity 0.5s"）
  const getStyleProperties = (key: StylePropertiesKey) =>
    (styles[key] || '').split(', '); // 避免undefined，分割成数组
    
  // 获取过渡(transition)相关的延迟和持续时间数组
  const transitionDelays = getStyleProperties(`${TRANSITION}Delay`);
  const transitionDurations = getStyleProperties(`${TRANSITION}Duration`);
  // 计算过渡的最大超时时间
  const transitionTimeout = getTransitionTimeout(transitionDelays, transitionDurations);
  
  // 获取动画(animation)相关的延迟和持续时间数组
  const animationDelays = getStyleProperties(`${ANIMATION}Delay`);
  const animationDurations = getStyleProperties(`${ANIMATION}Duration`);
  // 计算动画的最大超时时间
  const animationTimeout = getTransitionTimeout(animationDelays, animationDurations);
  
  // 初始化返回信息
  let type: CSSTransitionInfo['type'] = null;
  let timeout = 0;
  let propCount = 0;
  
  // 根据expectedType参数决定计算逻辑
  if (expectedType === TRANSITION) {
    // 只计算过渡(transition)信息
    if (transitionTimeout > 0) {
      type = TRANSITION;
      timeout = transitionTimeout;
      propCount = transitionDurations.length;
    }
  } else if (expectedType === ANIMATION) {
    // 只计算动画(animation)信息
    if (animationTimeout > 0) {
      type = ANIMATION;
      timeout = animationTimeout;
      propCount = animationDurations.length;
    }
  } else {
    // 未指定类型时，取两者中的最大值
    timeout = Math.max(transitionTimeout, animationTimeout);
    if (timeout > 0) {
      // 根据哪个超时时间更大来确定类型
      type = transitionTimeout > animationTimeout ? TRANSITION : ANIMATION;
    } else {
      type = null; // 无有效过渡或动画
    }
    
    // 根据类型设置属性数量
    if (type) {
      propCount =
        type === TRANSITION
          ? transitionDurations.length
          : animationDurations.length;
    } else {
      propCount = 0;
    }
  }
  
  // 检查过渡是否包含transform属性
  // 这很重要，因为transform属性的过渡通常需要硬件加速优化
  const hasTransform =
    type === TRANSITION &&
    /\b(?:transform|all)(?:,|$)/.test(
      getStyleProperties(`${TRANSITION}Property`).toString(),
    );
    
  // 返回完整的过渡/动画信息对象
  return {
    hasTransform, // 是否包含transform过渡
    propCount,    // 属性数量
    timeout,      // 最大超时时间（毫秒）
    type,         // 动画类型
  };
}