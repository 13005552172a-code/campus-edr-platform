import { getStorage, setStorage } from '@/utils/storage'

// 固定内置账号（不可注册、默认激活）
export const fixedUsers = [
  // 超级管理员
  { 
    userId: 'uid_super_000',
    username: 'super_admin', 
    password: '123456', 
    role: 'superAdmin', 
    name: '系统超管',
    status: 'active',
    manageScope: 'all' 
  },
  // 普通管理员1（A01栋）
  { 
    userId: 'uid_admin_001',
    username: 'admin_01', 
    password: '123456', 
    role: 'admin', 
    name: '楼宇管理员1',
    status: 'active',
    manageScope: { building: 'A01栋' } 
  },
  // 普通管理员2（A02栋）
  { 
    userId: 'uid_admin_002',
    username: 'admin_02', 
    password: '123456', 
    role: 'admin', 
    name: '楼宇管理员2',
    status: 'active',
    manageScope: { building: 'A02栋' } 
  },
  // 普通管理员3（A03栋）
  { 
    userId: 'uid_admin_003',
    username: 'admin_03', 
    password: '123456', 
    role: 'admin', 
    name: '楼宇管理员3',
    status: 'active',
    manageScope: { building: 'A03栋' } 
  }
]

// 获得所有用户(固定账号+注册账号)
export const getAllUsers=()=>{
  const registerUsers=getStorage(`register_users`)||[]
  return [...fixedUsers,...registerUsers]
}
// 新增账号
export const addRegisterUser=(user)=>{
  const registerUsers=getStorage(`register_users`)||[]
  user.userId=`uid_${user.role}_${Date.now()}`//生成唯一id
  user.status='pending'
  user.applyTime=new Date().toLocaleString()
  registerUsers.push(user)
  setStorage(`register_users`,registerUsers)//存储到本地
  return user
}

// 审核注册账号
export const reviewRegisterUser=(userId,status,rejectReason='')=>{
  const registerUsers=getStorage(`register_users`)||[]
  const index=registerUsers.findIndex(item=>item.userId===userId)
  if(index>-1){
    registerUsers[index].status=status
    registerUsers[index].reviewTime=new Date().toLocaleString()
    registerUsers[index].rejectReason=rejectReason
    setStorage(`register_users`,registerUsers)
    return true
  }else{
    return false
  }
}
// 获得待审批账号的列表
export const getPendingUsers=()=>{
  const registerUsers=getStorage(`register_users`)||[]
  return registerUsers.filter(item=>item.status==='pending')
}
// 获得失败账号的列表
export const getApprovedUsers=()=>{
  const registerUsers=getStorage(`register_users`)||[]
  return registerUsers.filter(item=>item.status!=='pending')
}