import { deviceFullList, roomList, buildingList } from './asset'

// 告警类型、风险级别配置
export const ALARM_TYPE = {
  IP_CHANGE: 'ip_change',
  SOFTWARE_INSTALL: 'software_install',
  CARD_OFF: 'card_off',
  NET_OUT: 'net_out'
}

export const ALARM_TYPE_TEXT = {
  ip_change: '违规修改IP地址',
  software_install: '违规安装软件',
  card_off: '关闭硬盘还原卡',
  net_out: '异常外联网络'
}

export const LEVEL = {
  HIGH: 'high',
  MIDDLE: 'middle',
  LOW: 'low'
}

export const LEVEL_TEXT = {
  high: '高危',
  middle: '中危',
  low: '低危'
}

export const STATUS = {
  PENDING: 'pending',
  PROCESSING: 'processing',
  FINISHED: 'finished'
}

export const STATUS_TEXT = {
  pending: '待处理',
  processing: '处理中',
  finished: '已处理'
}

// 随机生成告警数据（绑定设备、机房、楼宇、管理员）
export const generateAlarmList = () => {
  const list = []
  const typeKeys = Object.values(ALARM_TYPE)
  const levelKeys = Object.values(LEVEL)
  const statusKeys = Object.values(STATUS)

  // 从设备中随机抽取60条生成告警
  const sampleDevices = deviceFullList.sort(() => Math.random() - 0.5).slice(0, 60)

  sampleDevices.forEach((dev, idx) => {
    const type = typeKeys[Math.floor(Math.random() * typeKeys.length)]
    const level = levelKeys[Math.floor(Math.random() * levelKeys.length)]
    const status = statusKeys[Math.floor(Math.random() * statusKeys.length)]

    const room = roomList.find(r => r.id === dev.roomId)
    const building = buildingList.find(b => b.id === dev.buildingId)

    list.push({
      id: `alarm_${String(idx + 1).padStart(4, '0')}`,
      deviceId: dev.id,
      deviceName: dev.name,
      ip: dev.ip,
      roomId: dev.roomId,
      roomName: room?.name || '',
      buildingId: dev.buildingId,
      buildingName: building?.name || '',
      type,
      typeText: ALARM_TYPE_TEXT[type],
      level,
      levelText: LEVEL_TEXT[level],
      status,
      statusText: STATUS_TEXT[status],
      adminId: dev.adminId,
      happenTime: new Date(Date.now() - Math.random() * 7 * 24 * 3600 * 1000).toLocaleString(),
      message: `[${LEVEL_TEXT[level]}] ${ALARM_TYPE_TEXT[type]}，设备：${dev.name}，IP：${dev.ip}`
    })
  })
  return list
}

// 全量告警数据
export const alarmFullList = generateAlarmList()

// 根据登录用户权限过滤告警列表
export const getAlarmListByUser = (user) => {
  if (!user) return []
  // 超管：查看全部
  if (user.role === 'superAdmin') return alarmFullList
  // 楼宇管理员：只看自己管辖楼宇的告警
  if (user.role === 'admin') {
    const buildingName = user.manageScope.building
    const building = buildingList.find(b => b.name === buildingName)
    return alarmFullList.filter(item => item.buildingId === building?.id)
  }
  // 教师/学生：查看全部（可按业务扩展为只看自己课程相关）
  return alarmFullList
}

// 更新告警状态
export const updateAlarmStatus = (alarmId, status) => {
  const index = alarmFullList.findIndex(item => item.id === alarmId)
  if (index > -1) {
    alarmFullList[index].status = status
    alarmFullList[index].statusText = STATUS_TEXT[status]
    return true
  }
  return false
}