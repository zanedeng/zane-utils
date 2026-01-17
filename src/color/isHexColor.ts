/**
 * 检查字符串是否为有效的十六进制颜色值
 * 
 * @description 使用正则表达式验证字符串是否为有效的十六进制颜色值。
 * 支持两种格式：3位十六进制缩写（如#FFF）和6位完整十六进制（如#FFFFFF）。
 * 颜色值必须以#开头，后跟3或6个十六进制字符（不区分大小写）。
 * 
 * @param color - 要检查的颜色字符串
 * @returns 如果是有效的十六进制颜色值则返回true，否则返回false
 * 
 * @remarks
 * 正则表达式详解：`/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/`
 * - `^#`：以#开头
 * - `([0-9a-fA-F]{3}|[0-9a-fA-F]{6})`：匹配3位或6位十六进制字符
 * - `[0-9a-fA-F]`：匹配0-9数字和a-f/A-F字母
 * - `{3}`：匹配3个字符（3位缩写格式）
 * - `{6}`：匹配6个字符（6位完整格式）
 * - `$`：字符串结束
 * 
 * @example
 * // 3位缩写格式
 * isHexColor('#FFF'); // true
 * isHexColor('#abc'); // true
 * isHexColor('#123'); // true
 * 
 * @example
 * // 6位完整格式
 * isHexColor('#FFFFFF'); // true
 * isHexColor('#ABCDEF'); // true
 * isHexColor('#123456'); // true
 * 
 * @example
 * // 无效格式
 * isHexColor('FFFFFF'); // false (缺少#前缀)
 * isHexColor('#FF'); // false (长度不对)
 * isHexColor('#12345'); // false (5位长度)
 * isHexColor('#1234567'); // false (7位长度)
 * isHexColor('#GGG'); // false (非十六进制字符)
 * 
 * @note
 * 注意：此函数不检查RGBA、HSL等其他颜色格式，仅检查十六进制格式。
 * 3位缩写格式会被自动展开（如#F00展开为#FF0000），但本函数不进行展开操作。
 * 
 * @see {@link https://developer.mozilla.org/en-US/docs/Web/CSS/hex-color CSS十六进制颜色}
 */
export function isHexColor(color: string) {
  // 正则表达式匹配十六进制颜色值：
  // ^# - 以#开头
  // ([0-9a-fA-F]{3} - 3位十六进制字符（0-9, a-f, A-F）
  // | - 或
  // [0-9a-fA-F]{6}) - 6位十六进制字符
  // $ - 字符串结束
  const reg = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/
  
  // 使用test方法检查字符串是否符合正则表达式
  return reg.test(color)
}