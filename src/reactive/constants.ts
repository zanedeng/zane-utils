// 这个属性用于存储对原始对象（非响应式对象）的引用。当我们有一个响应式对象时，可以通过这个属性获取到它的原始对象。
export const REACTIVE_FLAG_RAW = '__v_raw';

// 这个属性是一个标志，用于表示一个对象是否是响应式的。
// 通常，当一个对象被转换成响应式对象后，会在这个对象上添加 __v_isReactive 属性，并设置为 true。
export const REACTIVE_FLAG_IS_REACTIVE = '__v_isReactive';

// 这个属性也是一个标志，用于表示一个对象应该跳过响应式转换。
// 即，即使这个对象被嵌套在一个响应式对象中，也不会将其转换为响应式对象。
// 这可以用于优化性能，或者避免某些不需要响应式的对象被转换。
export const REACTIVE_FLAG_SKIP = '__v_skip';

/**
 * 用于标识一个对象是否为ref的Symbol
 * @description 这个Symbol作为ref对象的内部属性键，用于快速判断对象是否为ref类型
 * @example
 * const myRef = ref(1);
 * console.log(myRef[isRefSymbol]); // true
 * @constant
 */
export const isRefSymbol = Symbol('isRef');

/**
 * 用于标识一个对象是否为计算属性ref的Symbol
 * @description 这个Symbol作为计算属性ref对象的内部属性键，用于区分普通ref和计算属性ref
 * @example
 * const myComputed = computed(() => someValue);
 * console.log(myComputed[isComputedSymbol]); // true
 * @constant
 */
export const isComputedSymbol = Symbol('isComputed');