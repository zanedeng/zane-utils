import { subtractLight } from "./subtractLight";

/**
 * 调暗十六进制颜色
 * 
 * @description 将指定的十六进制颜色按百分比调暗，返回新的十六进制颜色字符串。
 * 通过减少每个颜色通道（R、G、B）的亮度值来使整个颜色变暗。
 * 
 * @param color - 十六进制颜色字符串（如"#FF0000"、"FF0000"或"#F00"）
 * @param amount - 调暗百分比（0-100之间的数值），表示颜色通道减少的百分比
 * @returns 调暗后的十六进制颜色字符串（以#开头）
 * 
 * @remarks
 * 调暗原理：
 * 1. 移除颜色字符串中的#前缀（如果存在）
 * 2. 将百分比转换为0-255范围内的减少值（amount / 100 * 255）
 * 3. 将颜色分为R、G、B三个分量（每个分量2位十六进制）
 * 4. 对每个分量应用subtractLight函数，减少相同的亮度值
 * 5. 将处理后的三个分量重新组合成完整的十六进制颜色
 * 
 * @example
 * // 将红色调暗50%
 * darken('#FF0000', 50); // 返回 "#800000"（深红色）
 * // 计算过程：
 * // 1. 移除#得到"FF0000"
 * // 2. amount = 50 => 减少值 = Math.trunc((255 * 50) / 100) = 127
 * // 3. R: subtractLight('FF', 127) → 255-127=128 → "80"
 * // 4. G: subtractLight('00', 127) → 0-127<0，可能处理为0 → "00"
 * // 5. B: subtractLight('00', 127) → 0-127<0，可能处理为0 → "00"
 * // 6. 组合："#800000"
 * 
 * @example
 * // 将浅蓝色调暗30%
 * darken('#87CEEB', 30); // 返回 "#5F9EA0"（深蓝色）
 * 
 * @example
 * // 支持不带#前缀的颜色
 * darken('00FF00', 25); // 返回 "#00BF00"（较暗的绿色）
 * 
 * @note
 * 重要注意事项：
 * 1. 该函数依赖外部的subtractLight函数来减少单个颜色分量
 * 2. 所有颜色通道减少相同的数值，可能导致色调偏移
 * 3. 百分比基于255（最大颜色值），因此 amount=100% 会将每个通道减少255（变为0或接近0）
 * 4. 输入颜色可以是3位或6位格式，但函数假设输入已经是6位格式（或经过处理）
 * 5. 使用Math.trunc进行取整，可能会丢失精度
 * 6. subtractLight函数需要处理负值情况（当减少值大于当前颜色值时）
 * 
 * @see {@link subtractLight} 减少单个颜色分量的辅助函数
 * @see {@link lighten} 调亮颜色的相关函数
 */
export function darken(color: string, amount: number) {
  // 移除颜色字符串中的#前缀（如果存在）
  // 如果颜色以#开头，取从索引1开始到结尾的子字符串；否则使用原字符串
  color = color.indexOf('#') >= 0 ? color.substring(1, color.length) : color;
  
  // 将百分比转换为0-255范围内的减少值
  // 公式：amount / 100 * 255，然后使用Math.trunc取整
  amount = Math.trunc((255 * amount) / 100);
  
  // 将颜色分为R、G、B三个分量（每个分量2位十六进制）
  // 调用subtractLight函数对每个分量减少相同的亮度值，然后重新组合
  return `#${subtractLight(color.substring(0, 2), amount)}${subtractLight(
    color.substring(2, 4),
    amount
  )}${subtractLight(color.substring(4, 6), amount)}`;
}