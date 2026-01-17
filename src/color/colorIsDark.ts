import { hexToRGB } from "./hexToRGB";
import { isHexColor } from "./isHexColor";

/**
 * 判断颜色是否为深色
 * 
 * @description 根据十六进制颜色值判断是否为深色。使用亮度公式计算颜色的亮度，
 * 如果亮度小于192则认为是深色。函数会先验证输入是否为有效的十六进制颜色值。
 * 
 * @param color - 十六进制颜色字符串（如"#FF0000"、"#F00"或"FF0000"）
 * @returns 如果是深色返回true，如果是浅色返回false，如果颜色无效返回undefined
 * 
 * @remarks
 * 判断原理：
 * 1. 首先验证输入是否为有效的十六进制颜色
 * 2. 将十六进制颜色转换为RGB格式
 * 3. 使用亮度公式计算亮度值：L = R * 0.299 + G * 0.578 + B * 0.114
 * 4. 判断亮度是否小于192（阈值），小于则为深色，否则为浅色
 * 
 * 亮度公式说明：
 * 这个公式考虑了人眼对不同颜色的敏感度，权重分配为：
 * - 红色：0.299
 * - 绿色：0.578
 * - 蓝色：0.114
 * 
 * @example
 * // 判断深色
 * colorIsDark('#000000'); // true (黑色是深色)
 * colorIsDark('#333333'); // true (深灰色是深色)
 * 
 * @example
 * // 判断浅色
 * colorIsDark('#FFFFFF'); // false (白色是浅色)
 * colorIsDark('#FFFF00'); // false (黄色是浅色)
 * 
 * @example
 * // 无效颜色
 * colorIsDark('invalid'); // undefined
 * colorIsDark(''); // undefined
 * 
 * @note
 * 重要注意事项：
 * 1. 该函数依赖外部的isHexColor和hexToRGB函数
 * 2. 阈值192是根据经验设置的，可能需要根据不同应用场景调整
 * 3. 该公式主要用于判断文本颜色与背景色的对比度，确保可读性
 * 4. 如果输入颜色无效，函数返回undefined而不是false，使用时需要注意
 * 
 * @see {@link https://www.w3.org/TR/AERT/#color-contrast W3C颜色对比度标准}
 */
export function colorIsDark(color: string) {
  // 首先验证输入是否为有效的十六进制颜色，如果不是则返回undefined
  if (!isHexColor(color)) return;
  
  // 将十六进制颜色转换为RGB格式（例如："rgb(255, 0, 0)"）
  const rgbString = hexToRGB(color);
  
  // 从RGB字符串中提取R、G、B分量：
  // 1. 移除"rgb"、"RGB"、括号等字符
  // 2. 按逗号分割得到字符串数组
  // 3. 将每个字符串转换为数字，如果转换失败则默认为0
  const [r = 0, g = 0, b = 0] = rgbString
    .replace(/(?:\(|\)|rgb|RGB)*/g, '') // 移除括号和rgb前缀
    .split(',') // 按逗号分割为数组
    .map((item) => Number(item)); // 将每个分量转换为数字
  
  // 使用亮度公式计算颜色亮度并判断是否为深色
  // 公式：L = R * 0.299 + G * 0.578 + B * 0.114
  // 阈值：192（经验值，亮度小于192视为深色）
  return r * 0.299 + g * 0.578 + b * 0.114 < 192;
}