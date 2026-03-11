<!-- 登录额 无需登录 -->
<template>
  <div class="login">
  <div class="login-card">
    <div class="login-title">校园EDR安全管理平台</div>
  <el-form ref="LoginFormRef" :rules="loginRules" :model="LoginForm" class="Login-form">

    <el-form-item label="账号" prop="username">
      <el-input size="large" v-model="LoginForm.username" placeholder="请输入用户名" clearable />
    </el-form-item>

    <el-form-item label="密码" prop="password">
      <el-input type="password" size="large" v-model="LoginForm.password" placeholder="请输入密码" clearable />
    </el-form-item>

    <el-form-item label="角色" prop="role">
      <el-select v-model="LoginForm.role" placeholder="请选择登录的角色" style="width: 240px">
    <el-option label="超级管理员" value="superAdmin"/>
    <el-option label="普通管理员" value="admin"/>
    <el-option label="教师" value="teacher"/>
    <el-option label="学生" value="student"/>
  </el-select>
    </el-form-item>

    <el-form-item class="btn">
      <el-button @click="handleLogin" size="large" type="success">登录</el-button>
    </el-form-item>

    <el-form-item class="btn-link">
      <span>没有账号?</span>
      <el-link @click="toRegister" type="primary">注册教师/学生账号</el-link>
    </el-form-item>
  </el-form>
  </div>
  </div>
</template>

<script setup>
// 表单校验
// 登录，注册，跳转态势大盘
// 登录：{用户名，账号，角色 }
import { ElMessage } from 'element-plus'
import { ref, onMounted  } from 'vue'
import { useRouter } from 'vue-router'
import { setStorage, } from '../../utils/storage'
import { getAllUsers } from '../../mock/data/user'
import axios from 'axios'
const router=useRouter()
const LoginForm=ref({
  username:'',
  password:'',
  role:''
})
const loginRules=ref({//失去焦点触发
  username:[{required:true,message:'请输入用户名',trigger:'blur'}],
  password:[{required:true,message:'请输入密码',trigger:'blur'}],
  role:[{required:true,message:'请选择角色',trigger:'change'}]
})
onMounted(async()=>{
  try{
  const res=await axios.get('/user/userinfo')
  console.log('123');
  
  console.log(res.data)
  }catch(err){
    console.error(res);
    console.log('456');
    
  }
  
})
// const fixedUsers = [
//   // 超级管理员
//   { username: 'super_admin', password: '123456', role: 'superAdmin', name: '系统超管' },
//   // 普通管理员1
//   { username: 'admin_01', password: '123456', role: 'admin', name: '楼宇管理员1', manageScope: { building: 'A01栋' } },
//   // 测试教师
//   { username: 'teacher_001', password: '123456', role: 'teacher', name: '王老师', college: '计算机学院' },
//   // 测试学生
//   { username: 'stu_2024001', password: '123456', role: 'student', name: '李同学', classId: 'C202401' }
// ]

// 设置的目的 就是一次性检查所有表单项
const LoginFormRef=ref(null)

const handleLogin=()=>{
  LoginFormRef.value.validate((valid)=>{
    if(!valid) return 
    // 匹配账号
    const allUser=getAllUsers()
    const user=allUser.find(
      (item)=>
        item.username===LoginForm.value.username
        &&item.password===LoginForm.value.password
        &&item.role===LoginForm.value.role
    )
    if(user){
      if(user.status==='pending'){
        ElMessage.warning('账号审核中，请耐心等待')
        return
      }
      if(user.status==='rejected'){
        ElMessage.error(`账号审核已驳回：${user.rejectReason || '无驳回原因'}`)
        return
      }
      setStorage('user',user)
      ElMessage.success('登录成功')
      router.push(`/dashboard`)
    }
    else{
      ElMessage.error('用户名或密码错误')
    }
  })
}

const toRegister=()=>{
  router.push('/register')
}
</script>
