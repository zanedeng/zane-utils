/**
 * 组合多个事件处理器的通用工具函数
 * 用于在现有事件处理逻辑的基础上添加额外的处理逻辑，同时支持阻止默认行为控制
 * 常用于组件库中，允许用户自定义事件处理的同时保留内部默认行为
 * 
 * @template E - 事件对象类型
 * @param {((event: E) => boolean | undefined)} [theirsHandler] - 外部事件处理器，返回true表示阻止后续处理
 * @param {((event: E) => void)} [oursHandler] - 内部事件处理器，在外部处理器不阻止时执行
 * @param {Object} [options={}] - 配置选项
 * @param {boolean} [options.checkForDefaultPrevented=true] - 是否检查默认阻止行为
 * @returns {((event: E) => void)} 组合后的事件处理函数
 * 
 * @example
 * // 基本用法：组合两个事件处理器
 * const handleClick = composeEventHandlers(
 *   (e) => { console.log('用户处理器'); return false; }, // 返回false，不阻止内部处理器
 *   (e) => { console.log('内部处理器'); }
 * );
 * 
 * @example
 * // 使用外部处理器阻止内部处理器执行
 * const handleClick = composeEventHandlers(
 *   (e) => { 
 *     console.log('用户处理器，阻止默认'); 
 *     return true; // 返回true，阻止内部处理器执行
 *   },
 *   (e) => { console.log('这个不会执行'); }
 * );
 * 
 * @example
 * // 禁用默认阻止检查
 * const handleClick = composeEventHandlers(
 *   (e) => { console.log('用户处理器'); return true; },
 *   (e) => { console.log('内部处理器，即使外部返回true也会执行'); },
 *   { checkForDefaultPrevented: false }
 * );
 */
export const composeEventHandlers = <E>(
  theirsHandler?: (event: E) => boolean | undefined,
  oursHandler?: (event: E) => void,
  { checkForDefaultPrevented = true } = {},
) => {
  // 返回组合后的事件处理函数
  const handleEvent = (event: E) => {
    // 首先执行外部事件处理器，并获取其返回值
    // 外部处理器可以返回true来阻止内部处理器的执行
    const shouldPrevent = theirsHandler?.(event);

    // 判断是否应该执行内部处理器：
    // 1. 如果checkForDefaultPrevented为false，则忽略外部处理器的返回值
    // 2. 如果checkForDefaultPrevented为true，且外部处理器没有返回true
    if (checkForDefaultPrevented === false || !shouldPrevent) {
      // 执行内部事件处理器
      return oursHandler?.(event);
    }
  };
  return handleEvent;
};