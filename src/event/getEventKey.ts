import { isAndroid } from "../env/isAndroid";

/**
 * 从键盘事件中获取键值
 * 主要从KeyboardEvent的key属性获取，对于Android平台上的keyup事件进行特殊处理
 * 解决Android设备上event.key和event.code可能不准确的问题
 * 
 * @param {KeyboardEvent} event - 键盘事件对象
 * @returns {string} 获取到的键值字符串，如果无法获取则返回空字符串
 * 
 * @example
 * // 普通键盘事件
 * document.addEventListener('keydown', (e) => {
 *   const key = getEventKey(e);
 *   console.log(key); // 输出：'a', 'Enter', 'ArrowUp' 等
 * });
 * 
 * @example
 * // Android平台上的keyup事件特殊处理
 * // 当在输入框中输入时，如果event.key无效，则从输入框的值中获取最后一个字符
 * const input = document.querySelector('input');
 * input.addEventListener('keyup', (e) => {
 *   const key = getEventKey(e);
 *   console.log(key); // 输出：输入的最后一个字符
 * });
 * 
 * @see isAndroid - 假设存在的辅助函数，用于检测当前平台是否为Android
 */
export const getEventKey = (event: KeyboardEvent): string => {
  // 首先尝试使用event.key获取键值，但要排除'Unidentified'（未识别）的情况
  let key = event.key && event.key !== 'Unidentified' ? event.key : '';

  // Android平台特殊处理：
  // 在Android设备上，当输入字符或空格时，event.key和event.code可能不可靠
  // 因此在keyup事件中，我们直接从输入框的值中获取最后输入的字符
  // 注意：此处理仅对keyup事件有效
  if (!key && event.type === 'keyup' && isAndroid()) {
    // 假设事件目标是输入元素（如input或textarea）
    const target = event.target as HTMLInputElement;
    // 获取输入框的光标位置，并取光标前一个字符（即刚输入的字符）
    key = target.value.charAt((target.selectionStart || 0) - 1);
  }

  // 返回获取到的键值，如果以上方法都无效，则返回空字符串
  return key;
};