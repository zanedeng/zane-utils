/**
 * 将字符串的第一个字符转换为大写，其余字符保持不变
 * 如果字符串为空或第一个字符不是字母，返回原字符串
 * 
 * @param {string} str - 需要转换的字符串
 * @returns {string} 转换后的字符串，首字母大写
 * 
 * @example
 * // 基本用法
 * capitalizeFirst('hello') // 返回: 'Hello'
 * capitalizeFirst('world') // 返回: 'World'
 * 
 * @example
 * // 处理空字符串和单个字符
 * capitalizeFirst('') // 返回: ''
 * capitalizeFirst('a') // 返回: 'A'
 * 
 * @example
 * // 非字母开头的情况
 * capitalizeFirst('123abc') // 返回: '123abc'
 * capitalizeFirst(' test') // 返回: ' test'
 * 
 * @example
 * // 混合大小写
 * capitalizeFirst('jAVASCRIPT') // 返回: 'JAVASCRIPT'
 */
export function capitalizeFirst(str: string): string {
  // 如果字符串为空，直接返回
  if (!str) return str;
  
  // 获取第一个字符并转换为大写，然后拼接剩余部分
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * 另一种实现方式：支持Unicode字符
 * 使用现代JavaScript的Unicode安全方法处理可能包含辅助平面字符的字符串
 * 
 * @param {string} str - 需要转换的字符串
 * @returns {string} 转换后的字符串，首字母大写
 * 
 * @example
 * // 处理包含Unicode表情符号的字符串
 * capitalizeFirstUnicode('😀hello') // 返回: '😀hello'
 */
export function capitalizeFirstUnicode(str: string): string {
  if (!str) return str;
  
  // 使用扩展运算符将字符串分割为Unicode代码点数组
  const chars = [...str];
  if (chars.length === 0) return str;
  
  // 将第一个字符转换为大写
  chars[0] = chars[0].toUpperCase();
  
  // 重新组合字符串
  return chars.join('');
}