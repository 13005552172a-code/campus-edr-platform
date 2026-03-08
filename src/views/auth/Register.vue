<!-- 注册页 不需要登录 -->
<template>
  <div class="register">
    <div class="register-page">
      <div class="register-title">教师/学生账号注册</div>
    <el-form
    ref="registerRef"
    :model="register"
    :rules="registerRules"
    class="registerForm"
  >
    <el-form-item label="账号" prop="username">
      <el-input size="large" v-model="register.username" placeholder="请输入用户名" clearable />
    </el-form-item>

    <el-form-item  label="密码" prop="password">
      <el-input type="password" size="large" v-model="register.password" placeholder="请输入密码" clearable />
    </el-form-item>

    <el-form-item label="再输入一次密码" prop="repassword">
      <el-input type="password" size="large" v-model="register.repassword" placeholder="请再次输入密码" clearable />
    </el-form-item>
    
    <el-form-item label="真实姓名" prop="name">
      <el-input size="large" v-model="register.name" placeholder="请输入真实姓名" clearable />
    </el-form-item>
    
    <el-form-item label="角色" prop="role">
      <el-select v-model="register.role" placeholder="请选择角色" style="width: 240px">
    <el-option label="教师" value="teacher"/>
    <el-option label="学生" value="student"/>
  </el-select>
    </el-form-item>
    <!-- 教师专属 -->
    <el-form-item v-if="register.role==='teacher'" label="所属学院" prop="college">
      <el-select v-model="register.college" placeholder="请选择所属学院" style="width: 240px">
    <el-option label="计算机学院" value="计算机学院"/>
    <el-option label="通识教育学院" value="通识教育学院"/>
    <el-option label="数字传媒学院" value="数字传媒学院"/>
  </el-select>
    </el-form-item>
    <!-- 学生专属 -->
    <el-form-item v-if="register.role==='student'" label="所属班级" prop="classId">
      <el-select v-model="register.classId" placeholder="请选择所属班级" style="width: 240px">
    <el-option label="计科2024-01班" value="C202401" />
    <el-option label="计科2024-02班" value="C202402" />
    <el-option label="通识2024-01班" value="C202403" />
  </el-select>
    </el-form-item>

    <el-form-item  >
      <el-button @click="handleRegister" type="primary" size="large">
            提交注册申请
        </el-button>
      <el-button size="large" @click="backLogin" type="success">返回登录</el-button>
    </el-form-item>
  </el-form>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { getAllUsers,addRegisterUser } from '../../mock/data/user';
const router = useRouter();
const registerRef=ref(null);


const register=ref({
  username:'',
  password:'',
  repassword:'',
  name:'',
  role:'',
  college:'',
  classId:''
})

// 表单验证
const registerRules=ref({
  username:[{ required: true, message: '请输入用户名', trigger: 'blur' },
    {pattern: /^[a-zA-Z0-9_]+$/, message: '账号仅支持字母、数字、下划线', trigger: 'blur'}
  ],
  password:[{ required: true, message: '请输入密码', trigger: 'blur' },
    {min:6, message: '密码长度至少6位', trigger: 'blur'}
  ],
  repassword:[{ required: true, message: '请输入密码', trigger: 'blur' },
    {
      validator: (rule, value, callback) => {
        if(value!==register.value.password){
          callback(new Error('两次输入密码不一致'));
        }else{
          callback();
        }
      },
      trigger: 'blur'
    }
  ],
  name: [{ required: true, message: '请输入真实姓名', trigger: 'blur' }],
  role: [{ required: true, message: '请选择角色', trigger: 'change' }],
  college: [{ required: true, message: '请选择所属学院', trigger: 'change' }],
  classId: [{ required: true, message: '请选择所属班级', trigger: 'change' }]
})

// 提交注册
const handleRegister=()=>{
  registerRef.value.validate((valid)=>{
    if(!valid)return 

    const allUser=getAllUsers()
    const isExist=allUser.some(item=>item.username===register.value.username)
    if(isExist){
      ElMessage.error('该账号已注册，请直接登录')
      return
    }
    const userData={
      username:register.value.username,
      password:register.value.password,
      name:register.value.name,
      role:register.value.role,
      ...(register.value.role === 'teacher' && { college: register.value.college }),
      ...(register.value.role === 'student' && { classId: register.value.classId })
    }
    addRegisterUser(userData)
    ElMessage.success('注册成功，请等待管理员审核')
    router.push('/login');
  })
}

const backLogin=()=>{
  router.push('/login');
}

</script>