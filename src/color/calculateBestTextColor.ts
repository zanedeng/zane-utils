import { contrast } from "./contrast";
import { hexToRGB } from "./hexToRGB"

/**
 * 计算给定背景色的最佳文本颜色
 * 
 * @description 根据给定的十六进制背景颜色，计算最适合的文本颜色（黑色或白色）。
 * 通过计算背景色与黑色的对比度，根据预设阈值决定使用黑色还是白色文本，
 * 以确保文本在不同背景色下具有良好的可读性。
 * 
 * @param hexColor - 背景的十六进制颜色字符串（如"#FF0000"或"FF0000"）
 * @returns 返回最佳文本颜色，要么是黑色（#000000），要么是白色（#FFFFFF）
 * 
 * @remarks
 * 决策逻辑：
 * 1. 将十六进制背景色转换为RGB格式
 * 2. 计算背景色与纯黑色（[0,0,0]）的对比度
 * 3. 如果对比度大于等于12，则返回黑色文本，否则返回白色文本
 * 
 * 阈值说明：
 * 阈值12是一个经验值，通常用于确保文本可读性：
 * - 对比度≥12：背景色足够浅，黑色文本可见性好
 * - 对比度<12：背景色较深，白色文本可见性更好
 * 
 * @example
 * // 浅色背景，选择黑色文本
 * calculateBestTextColor('#FFFFFF'); // 返回 "#000000"
 * 
 * @example
 * // 深色背景，选择白色文本
 * calculateBestTextColor('#000000'); // 返回 "#FFFFFF"
 * 
 * @example
 * // 中等亮度背景
 * calculateBestTextColor('#808080'); // 根据对比度可能返回黑色或白色
 * 
 * @note
 * 重要注意事项：
 * 1. 该函数依赖外部的hexToRGB和contrast函数
 * 2. 阈值12是经验值，可能需要根据具体应用场景调整
 * 3. 假设输入的十六进制颜色已经过验证，否则可能导致错误
 * 
 * @see {@link hexToRGB} 将十六进制颜色转换为RGB格式
 * @see {@link contrast} 计算两种颜色之间的对比度
 */
export function calculateBestTextColor(hexColor: string) {
  // 将十六进制颜色转换为RGB格式字符串
  const rgbColor = hexToRGB(hexColor)
  
  // 计算背景色与纯黑色([0,0,0])的对比度
  // 提取RGB分量（假设hexToRGB返回"R,G,B"格式）
  const rgbArray = rgbColor.replace('RGB(', '').replace(')', '').split(',');
  
  // 转换为数字数组
  const [r, g, b] = rgbArray.map(Number);
  
  // 计算与黑色和白色的对比度
  const contrastWithBlack = contrast([r, g, b], [0, 0, 0]);
  const contrastWithWhite = contrast([r, g, b], [255, 255, 255]);
  
  // 选择对比度更高的文本颜色
  return contrastWithBlack >= contrastWithWhite ? '#000000' : '#FFFFFF';
}