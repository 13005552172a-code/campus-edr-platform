import { alarmFullList } from './alert.js'
import { getStorage, setStorage } from '@/utils/storage.js'

// 新建文件，定义处置枚举、生成模拟处置数据，提供状态更新与日志存储方法：

// 处置类型
export const DISPOSE_TYPE = {
  LOCK_SCREEN: 'lock_screen',
  SYSTEM_RESTORE: 'system_restore',
  WHITELIST: 'whitelist',
  IGNORE: 'ignore'
}

export const DISPOSE_TYPE_TEXT = {
  lock_screen: '远程锁屏',
  system_restore: '镜像恢复',
  whitelist: '加入白名单',
  ignore: '忽略告警'
}

// 处置结果状态
export const DISPOSE_STATUS = {
  WAIT: 'wait',
  SUCCESS: 'success',
  FAIL: 'fail'
}

export const DISPOSE_STATUS_TEXT = {
  wait: '待执行',
  success: '执行成功',
  fail: '执行失败'
}

// 获取本地存储的处置记录
const getDisposeRecords = () => getStorage('dispose_records') || []

// 保存处置记录
const saveDisposeRecords = (records) => setStorage('dispose_records', records)

// ===================== 新增：随机生成处置记录函数 =====================
const generateDisposeList = () => {
  const list = []
  const disposeTypeKeys = Object.values(DISPOSE_TYPE)
  const statusKeys = Object.values(DISPOSE_STATUS)
  // 从告警列表随机选20条生成处置记录（数量可自定义）
  const sampleAlarms = alarmFullList.sort(() => Math.random() - 0.5).slice(0, 20)
  // 模拟操作员
  const operators = ['管理员张三', '管理员李四', '系统自动处置', '运维王五']

  sampleAlarms.forEach((alarm, idx) => {
    const disposeType = disposeTypeKeys[Math.floor(Math.random() * disposeTypeKeys.length)]
    const status = statusKeys[Math.floor(Math.random() * statusKeys.length)]
    const operator = operators[Math.floor(Math.random() * operators.length)]
    
    list.push({
      disposeId: `dispose_${String(idx + 1).padStart(4, '0')}`,
      alarmId: alarm.id,
      alarmInfo: alarm.message,
      deviceId: alarm.deviceId,
      deviceName: alarm.deviceName,
      ip: alarm.ip,
      roomName: alarm.roomName,
      disposeType,
      disposeTypeText: DISPOSE_TYPE_TEXT[disposeType],
      status,
      statusText: DISPOSE_STATUS_TEXT[status],
      remark: `${DISPOSE_TYPE_TEXT[disposeType]}${status === 'fail' ? '（失败：设备离线）' : '（执行成功）'}`,
      operator,
      // 随机生成近7天的处置时间
      operateTime: new Date(Date.now() - Math.random() * 7 * 24 * 3600 * 1000).toLocaleString(),
      adminId: alarm.adminId
    })
  })
  return list
}


// 创建处置单
export const createDispose = (alarmId, disposeType, remark = '') => {
  const alarm = alarmFullList.find(item => item.id === alarmId)
  if (!alarm) return null

  const user = getStorage('user')
  const record = {
    disposeId: `dispose_${Date.now()}`,
    alarmId: alarm.id,
    alarmInfo: alarm.message,
    deviceId: alarm.deviceId,
    deviceName: alarm.deviceName,
    ip: alarm.ip,
    roomName: alarm.roomName,
    disposeType,
    disposeTypeText: DISPOSE_TYPE_TEXT[disposeType],
    status: DISPOSE_STATUS.SUCCESS,
    statusText: DISPOSE_STATUS_TEXT.success,
    remark,
    operator: user?.name || '未知操作员',
    operateTime: new Date().toLocaleString(),
    adminId: alarm.adminId
  }

  const list = getDisposeRecords()
  list.unshift(record)
  saveDisposeRecords(list)
  return record
}

// 根据用户权限过滤处置列表
export const getDisposeListByUser = () => {
  const user = getStorage('user')
  if (!user) return []

  let list = getDisposeRecords()

  // ===================== 新增：无数据时自动生成并保存 =====================
    if (list.length === 0) {
      list = generateDisposeList()
      saveDisposeRecords(list)
    }

  // 普通管理员只看自己楼宇的处置记录
  if (user.role === 'admin') {
    const buildingName = user.manageScope.building
    list = list.filter(item => {
      const alarm = alarmFullList.find(a => a.id === item.alarmId)
      return alarm?.buildingName === buildingName
    })
  }

  return list
}

// 清空模拟数据(可选工具)
export const clearDisposeRecords = () => setStorage('dispose_records', [])