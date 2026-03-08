<template>
  <h1>404 Not Found</h1>
  <p>抱歉，您访问的页面不存在。</p>
  <el-button type="primary" @click="goback" >返回首页</el-button>
  <el-button  @click="gologin">返回登录</el-button>
</template>
<script setup>
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
const router=useRouter()
const goback=()=>{
  ElMessage.success('返回首页')
  router.push('/dashboard');
}
const gologin=()=>{
  ElMessage.success('返回登录')
  router.push('/login');
}
</script>