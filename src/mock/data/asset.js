// 楼宇数据
export const buildingList = [
  { id: 'building_A01', name: 'A01栋', desc: '公共计算机教学楼' },
  { id: 'building_A02', name: 'A02栋', desc: '公共计算机教学楼' },
  { id: 'building_A03', name: 'A03栋', desc: '理工专业实验楼' }
]

// 机房数据（每栋2个机房）
export const roomList = [//id标识，名称，所在楼栋，所在楼层，容量，管理员id
  { id: 'room_A01_01', name: 'A01-01机房', buildingId: 'building_A01',
     floor: '2F', capacity: 60, adminId: 'uid_admin_001' },
  { id: 'room_A01_02', name: 'A01-02机房', buildingId: 'building_A01', floor: '3F', capacity: 60, adminId: 'uid_admin_001' },
  { id: 'room_A02_01', name: 'A02-01机房', buildingId: 'building_A02', floor: '2F', capacity: 60, adminId: 'uid_admin_002' },
  { id: 'room_A02_02', name: 'A02-02机房', buildingId: 'building_A02', floor: '3F', capacity: 60, adminId: 'uid_admin_002' },
  { id: 'room_A03_01', name: 'A03-01机房', buildingId: 'building_A03', floor: '2F', capacity: 60, adminId: 'uid_admin_003' },
  { id: 'room_A03_02', name: 'A03-02机房', buildingId: 'building_A03', floor: '3F', capacity: 60, adminId: 'uid_admin_003' }
]

// 生成设备数据（每个机房60台，批量构造）
export const generateDeviceList = () => {
  const devices = []
  let deviceId = 1
  const statusList = ['online', 'offline', 'warning']//状态
  const systemList = ['Windows 10', 'Windows 11', 'Ubuntu 22.04']//操作系统

  roomList.forEach(room => {
    for (let i = 1; i <= 60; i++) {
      devices.push({
        id: `device_${String(deviceId).padStart(4, '0')}`,
        name: `${room.name}-机位${i}`,
        roomId: room.id,
        buildingId: room.buildingId,
        ip: `192.168.${parseInt(room.id.slice(-2))}.${i}`,
        system: systemList[Math.floor(Math.random() * systemList.length)],
        status: statusList[Math.floor(Math.random() * statusList.length)],
        adminId: room.adminId
      })
      deviceId++
    }
  })
  return devices
}

// 全量设备数据
export const deviceFullList = generateDeviceList()

// 根据用户角色，过滤设备列表
export const getDeviceListByUser=(user)=>{
  if(!user) return []
  if(user.role==='superAdmin') return deviceFullList
  if(user.role==='admin'){
    const buildingNmae=user.manageScope.building//设置的管理员管理的楼栋
    const building=buildingList.find(b=>b.name===buildingNmae)//查找楼宇信息和管路员对应的信息
    return deviceFullList.filter(item => item.buildingId === building?.id)//返回该楼栋的设备列表
  }
  // 暂时看全部
  return deviceFullList
}
// 机房信息
export const  getRoomListByUser=(user)=>{
  if(!user) return []
  if(user.role==='superAdmin') return roomList
  if(user.role==='admin'){
    const buildingNmae=user.manageScope.building//设置的管理员管理的楼栋
    const building=buildingList.find(b=>b.name===buildingNmae)//查找楼宇信息和管路员对应的信息
    return roomList.filter(item => item.buildingId === building?.id)//返回该楼栋的机房列表
  }
  return roomList
}