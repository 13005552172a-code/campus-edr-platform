<template>
  <div class="app">
    <!-- 登录后显示完整布局，未登录显示登录/注册页 -->
    <FullLayout v-if="isLogin" />
    <router-view v-else />
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import FullLayout from './components/Layout/FullLayout.vue'
import { getStorage } from './utils/storage'

const isLogin = ref(false)

// 初始化登录状态
const checkLoginStatus = () => {
  isLogin.value = !!getStorage('user')
}

onMounted(() => {
  checkLoginStatus()
})

</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}
html, body {
  height: 100%;
}
</style>