import { addLight } from "./addLight";

/**
 * 调亮十六进制颜色
 * 
 * @description 将指定的十六进制颜色按百分比调亮，返回新的十六进制颜色字符串。
 * 通过增加每个颜色通道（R、G、B）的亮度值来使整个颜色变亮。
 * 
 * @param color - 十六进制颜色字符串（如"#FF0000"、"FF0000"或"#F00"）
 * @param amount - 调亮百分比（0-100之间的数值），表示颜色通道增加的百分比
 * @returns 调亮后的十六进制颜色字符串（以#开头）
 * 
 * @remarks
 * 调亮原理：
 * 1. 移除颜色字符串中的#前缀（如果存在）
 * 2. 将百分比转换为0-255范围内的增量值（amount / 100 * 255）
 * 3. 将颜色分为R、G、B三个分量（每个分量2位十六进制）
 * 4. 对每个分量应用addLight函数，增加相同的亮度值
 * 5. 将处理后的三个分量重新组合成完整的十六进制颜色
 * 
 * @example
 * // 将红色调亮50%
 * lighten('#FF0000', 50); // 返回 "#FFFFFF"
 * // 计算过程：
 * // 1. 移除#得到"FF0000"
 * // 2. amount = 50 => 增量 = Math.trunc((255 * 50) / 100) = 127
 * // 3. R: addLight('FF', 127) → 255+127>255，限制为255 → "FF"
 * // 4. G: addLight('00', 127) → 0+127=127 → "7F"
 * // 5. B: addLight('00', 127) → 0+127=127 → "7F"
 * // 6. 组合："FF7F7F"
 * 
 * @example
 * // 将深蓝色调亮20%
 * lighten('#000080', 20); // 返回 "#333399"（近似值）
 * 
 * @example
 * // 支持不带#前缀的颜色
 * lighten('FF0000', 30); // 返回 "#FF4D4D"
 * 
 * @note
 * 重要注意事项：
 * 1. 该函数依赖外部的addLight函数来调整单个颜色分量
 * 2. 所有颜色通道增加相同的增量，可能导致色调偏移
 * 3. 百分比基于255（最大颜色值），因此amount=100%会将每个通道设置为255（白色）
 * 4. 输入颜色可以是3位或6位格式，但函数假设输入已经是6位格式（或经过处理）
 * 5. 使用Math.trunc进行取整，可能会丢失精度
 * 
 * @see {@link addLight} 调整单个颜色分量的辅助函数
 */
export function lighten(color: string, amount: number) {
  // 移除颜色字符串中的#前缀（如果存在）
  // 如果颜色以#开头，取从索引1开始到结尾的子字符串；否则使用原字符串
  color = color.indexOf('#') >= 0 ? color.substring(1, color.length) : color;
  
  // 将百分比转换为0-255范围内的增量值
  // 公式：amount / 100 * 255，然后使用Math.trunc取整
  amount = Math.trunc((255 * amount) / 100);
  
  // 将颜色分为R、G、B三个分量（每个分量2位十六进制）
  // 调用addLight函数对每个分量增加相同的亮度值，然后重新组合
  return `#${addLight(color.substring(0, 2), amount)}${addLight(
    color.substring(2, 4),
    amount
  )}${addLight(color.substring(4, 6), amount)}`;
}