<template>
  <el-container style="height: 100vh;">
    <!-- 侧边栏 -->
    <el-aside   width="200px" class="sidebar">
      <el-menu
        default-active="/dashboard"
        class="el-menu-vertical-demo"
        background-color="#2f4050"
        text-color="#fff"
        active-text-color="#409eff"
        router
      >
        <el-menu-item index="/dashboard">安全态势大盘</el-menu-item>
        <el-sub-menu  index="/asset">
          <template #title>
            <i class="el-icon-office-building"></i>
            <span>资产管理</span>
          </template>
          <el-menu-item v-if="user?.role==='admin'||'superAdmin'" index="/asset/building">楼宇机房管理</el-menu-item>
          <el-menu-item v-if="user?.role==='admin'||'superAdmin'" index="/asset/device">终端设备管理</el-menu-item>
          <el-menu-item v-if="user?.role==='admin'||'superAdmin'" index="/alert/list">行为警告中心</el-menu-item>
          <el-menu-item v-if="user?.role==='superAdmin'" index="/system/role" ><span>权限管理</span></el-menu-item>
        </el-sub-menu>
        <!-- 仅超管可见 -->

      </el-menu>
    </el-aside>

    <!-- 右侧内容区（头部+主体） -->
    <el-container>
      <el-header class="header">
        <div class="header-title">校园EDR智能端点检测与响应平台</div>
        <div class="user-info">
          <el-button v-if="user" type="danger" @click="reLogin">退出登录</el-button>
        </div>
      </el-header>
      <!-- 核心：在这里嵌入路由出口，显示不同页面内容 -->
      <el-main class="main-content">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup>
import { onMounted, ref } from 'vue';
import { getStorage, removeStorage } from '../../utils/storage'; 
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus'

const router = useRouter()
const user = ref(null);

// 渲染前获取用户信息
onMounted(() => {
  user.value = getStorage('user');
  if (!user.value) {
    router.push('/login');
  }
})

// 退出登录
const reLogin = () => {
  removeStorage('user');
  ElMessage.success('退出成功');
  router.push('/login');
}
</script>

<style scoped>
/* 布局样式优化 */
.sidebar {
  height: 100vh;
  color: #333;
  box-sizing: border-box;
}

.header {
  background-color: #fff;
  color: #333;
  line-height: 60px;
  padding: 0 20px;
  border-bottom: 1px solid #e6e6e6;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-title {
  font-size: 16px;
  font-weight: 600;
  color: #1f2d3d;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 15px;
}

.main-content {
  padding: 20px;
  background-color: #f5f7fa;
  height: calc(100vh - 60px);
  overflow-y: auto;
}

/* 菜单样式优化 */
.el-menu-vertical-demo {
  height: 100%;
  border-right: none;
}
</style>