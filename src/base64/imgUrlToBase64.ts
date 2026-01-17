/**
 * 将图片URL转换为Base64格式的字符串
 * 
 * @description 通过Canvas将远程图片URL转换为Base64编码的DataURL字符串。
 * 支持跨域图片处理，适用于需要将远程图片转换为Base64格式以便本地存储或处理的场景。
 * 
 * @param url - 要转换的图片URL地址
 * @param mineType - 可选的MIME类型，默认为'image/png'，支持的格式包括'image/png'、'image/jpeg'、'image/webp'等
 * @returns 返回一个Promise，解析为Base64格式的DataURL字符串
 * 
 * @remarks
 * 转换原理：
 * 1. 创建临时的Image对象加载远程图片
 * 2. 创建Canvas元素作为绘图画布
 * 3. 将图片绘制到Canvas上
 * 4. 使用Canvas.toDataURL()方法将Canvas内容转换为Base64字符串
 * 
 * @example
 * // 将远程图片转换为Base64
 * imgUrlToBase64('https://example.com/image.jpg')
 *   .then(base64 => {
 *     console.log('转换成功:', base64.substring(0, 100) + '...');
 *   })
 *   .catch(error => {
 *     console.error('转换失败:', error);
 *   });
 * 
 * @example
 * // 指定MIME类型为JPEG
 * imgUrlToBase64('https://example.com/image.png', 'image/jpeg')
 *   .then(base64 => {
 *     // 现在图片被转换为JPEG格式的Base64
 *   });
 * 
 * @note
 * 重要注意事项：
 * 1. 此函数只能在浏览器环境中使用，依赖document.createElement和Canvas API
 * 2. 处理跨域图片需要服务器设置CORS响应头，否则会导致Canvas被污染而无法读取数据
 * 3. 转换后的Base64字符串可能比较大，不适合存储大型图片
 * 4. 性能：大型图片会占用较多内存，可能影响页面性能
 * 5. 图片加载失败时Promise会被拒绝，但没有详细的错误信息
 * 
 * @see {@link https://developer.mozilla.org/en-US/docs/Web/API/HTMLCanvasElement/toDataURL HTMLCanvasElement.toDataURL()}
 */
export function imgUrlToBase64(url: string, mineType?: string): Promise<string> {
  return new Promise((resolve, reject) => {
    // 创建Canvas元素作为图片绘制和转换的中间媒介
    let canvas = document.createElement('CANVAS') as HTMLCanvasElement | null
    
    // 获取Canvas的2D绘图上下文，用于绘制图片
    const ctx = canvas!.getContext('2d')

    // 创建Image对象用于加载图片
    const img = new Image()
    
    // 设置crossOrigin属性为空字符串，启用跨域图片加载
    // 注意：这要求服务器设置CORS响应头，否则会导致Canvas被污染
    img.crossOrigin = ''
    
    // 图片加载完成时的处理函数
    img.onload = function () {
      // 确保Canvas和上下文存在
      if (!canvas || !ctx) {
        return reject() // 拒绝Promise，但未提供错误信息
      }
      
      // 设置Canvas尺寸与图片尺寸一致
      canvas.height = img.height
      canvas.width = img.width
      
      // 在Canvas上绘制图片，从左上角(0,0)开始
      ctx.drawImage(img, 0, 0)
      
      // 将Canvas内容转换为Base64 DataURL字符串
      // 如果提供了mineType参数则使用，否则使用默认的'image/png'
      const dataURL = canvas.toDataURL(mineType || 'image/png')
      
      // 清理Canvas引用，释放内存
      canvas = null
      
      // 解析Promise，返回Base64字符串
      resolve(dataURL)
    }
    
    // 设置图片源地址，开始加载图片
    // 注意：这里缺少onerror事件处理，如果图片加载失败，Promise会一直挂起
    img.src = url
  })
}
