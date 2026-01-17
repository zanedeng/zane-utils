import { getEventKey } from "./getEventKey";

export const EVENT_CODE = {
  backspace: 'Backspace',
  delete: 'Delete',
  down: 'ArrowDown', // 40
  end: 'End',
  enter: 'Enter',
  esc: 'Escape',
  home: 'Home',
  left: 'ArrowLeft', // 37
  numpadEnter: 'NumpadEnter',
  pageDown: 'PageDown',
  pageUp: 'PageUp',
  right: 'ArrowRight', // 39
  space: 'Space',
  tab: 'Tab',
  up: 'ArrowUp', // 38
};

/**
 * 从键盘事件中获取事件代码（event.code）
 * 优先使用event.code属性，对于Android平台等event.code不可用的情况，尝试通过event.key进行映射
 * 主要用于处理跨浏览器和跨平台的键盘事件代码兼容性问题
 * 
 * @param {KeyboardEvent} event - 键盘事件对象
 * @returns {string} 获取到的事件代码字符串，如果无法获取则返回空字符串
 * 
 * @example
 * // 普通键盘事件
 * document.addEventListener('keydown', (e) => {
 *   const code = getEventCode(e);
 *   console.log(code); // 输出：'KeyA', 'Enter', 'ArrowUp' 等标准事件代码
 * });
 * 
 * @example
 * // Android平台特殊处理
 * // 当event.code无效时，尝试从event.key映射到事件代码
 * const code = getEventCode(androidKeyEvent);
 * 
 * @see getEventKey - 用于获取键值的辅助函数
 * @see EVENT_CODE - 假设存在的常量对象，包含标准事件代码映射
 */
export const getEventCode = (event: KeyboardEvent): string => {
  // 首先尝试使用event.code获取事件代码，但要排除'Unidentified'（未识别）的情况
  // 这是标准的键盘事件代码属性，提供了物理按键的标识
  if (event.code && event.code !== 'Unidentified') return event.code;
  
  // Android平台特殊处理：
  // 在Android设备上，event.code可能总是空字符串（参见MDN兼容性说明）
  // 因此我们需要通过event.key来推断事件代码
  const key = getEventKey(event);

  if (key) {
    // 如果key存在于我们定义的标准事件代码映射中，直接返回该key作为事件代码
    // 这假设EVENT_CODE是一个包含标准键值到事件代码映射的对象
    if (Object.values(EVENT_CODE).includes(key)) return key;

    // 特殊情况处理：空格键的key是' '，但我们可能需要将其映射为标准的'Space'代码
    switch (key) {
      case ' ': {
        return EVENT_CODE.space; // 假设EVENT_CODE.space是'Space'
      }
      default: {
        // 对于无法映射的其他键，返回空字符串
        return '';
      }
    }
  }

  // 如果既没有event.code，也没有有效的key，则返回空字符串
  return '';
};