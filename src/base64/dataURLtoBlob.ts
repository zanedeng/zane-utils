/**
 * 将DataURL格式的Base64字符串转换为Blob对象
 * 
 * @description 将DataURL（如：`data:image/png;base64,iVBORw0KGgoAAAANSUhEUg...`）
 * 转换为对应的Blob对象。适用于将前端生成的DataURL数据转换为二进制文件以便下载或上传。
 * 
 * @param base64Buf - DataURL格式的Base64字符串，通常以`data:[MIME类型];base64,`开头
 * @returns 转换后的Blob对象，可用于创建文件、下载或FormData上传
 * 
 * @remarks
 * 转换步骤：
 * 1. 分离DataURL的MIME类型和Base64数据部分
 * 2. 解析出MIME类型（如：image/png, application/pdf等）
 * 3. 将Base64字符串解码为二进制字符串
 * 4. 将二进制字符串转换为Uint8Array
 * 5. 使用MIME类型和Uint8Array创建Blob对象
 * 
 * @example
 * // 将Canvas转换为Blob
 * const canvas = document.getElementById('myCanvas');
 * const dataURL = canvas.toDataURL('image/png');
 * const blob = dataURLtoBlob(dataURL);
 * 
 * // 使用Blob创建下载链接
 * const url = URL.createObjectURL(blob);
 * const a = document.createElement('a');
 * a.href = url;
 * a.download = 'image.png';
 * a.click();
 * 
 * @note
 * 重要注意事项：
 * 1. 输入必须是完整的DataURL格式，包含MIME类型和base64数据
 * 2. 使用window.atob进行Base64解码，只能处理ASCII字符串
 * 3. 对于大型文件，可能会影响性能，因为需要一次性将所有数据加载到内存中
 * 4. 该函数假设DataURL格式正确，如果格式不正确可能会抛出异常
 * 
 * @see {@link https://developer.mozilla.org/en-US/docs/Web/API/WindowOrWorkerGlobalScope/atob Window.atob()}
 * @see {@link https://developer.mozilla.org/en-US/docs/Web/API/Blob Blob API}
 */
export function dataURLtoBlob(base64Buf: string): Blob {
  // 将DataURL按逗号分割，第一部分包含MIME类型信息，第二部分是Base64编码的数据
  const arr = base64Buf.split(',')
  
  // 获取第一部分，包含类似"data:image/png;base64"的内容
  const typeItem = arr[0]
  
  // 使用正则表达式从第一部分提取MIME类型（如：image/png）
  // 正则匹配格式：冒号(:)到分号(;)之间的内容
  const mime = typeItem?.match(/:(.*?);/)![1]
  
  // 解码Base64字符串：atob将Base64字符串转换为二进制字符串
  // 注意：atob只能处理ASCII字符串，处理非ASCII字符可能会出错
  const bstr = window.atob(arr[1] || '')
  
  // 获取解码后二进制字符串的长度
  let n = bstr.length
  
  // 创建与二进制字符串长度相同的Uint8Array（无符号8位整型数组）
  const u8arr = new Uint8Array(n)
  
  // 从后向前遍历二进制字符串，将每个字符的字符代码填充到Uint8Array中
  // 使用while(n--)实现从后向前遍历，避免创建额外的循环变量
  while (n--) {
    // charCodeAt返回字符的Unicode编码，对于ASCII字符范围0-255
    u8arr[n] = bstr.charCodeAt(n)
  }
  
  // 使用Uint8Array和提取的MIME类型创建Blob对象
  return new Blob([u8arr], { type: mime })
}