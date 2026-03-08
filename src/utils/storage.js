// 存储前缀（避免和其他项目冲突）
const PREFIX = 'campus_edr_'

/**
 * 存储数据到localStorage
 * @param {string} key 键名
 * @param {any} value 数据
 */
export const setStorage = (key, value) => {
  localStorage.setItem(PREFIX + key, JSON.stringify(value))
}

/**
 * 从localStorage读取数据
 * @param {string} key 键名
 * @returns {any} 存储的数据
 */
export const getStorage = (key) => {
  const data = localStorage.getItem(PREFIX + key)
  return data ? JSON.parse(data) : null
}

/**
 * 删除localStorage中的数据
 * @param {string} key 键名
 */
export const removeStorage = (key) => {
  localStorage.removeItem(PREFIX + key)
}

/**
 * 清空所有localStorage数据
 */
export const clearStorage = () => {
  localStorage.clear()
}