<template>
  <el-container style="height: 100vh;">
    <!-- 侧边栏 -->
    <el-aside width="200px" class="sidebar">
      <el-menu
        default-active="/dashboard"
        class="el-menu-vertical-demo"
        background-color="#2f4050"
        text-color="#fff"
        active-text-color="#409eff"
        router
      >
        <el-menu-item index="/dashboard">安全态势大盘</el-menu-item>
        <el-sub-menu index="/asset">
          <template #title>
            <i class="el-icon-office-building"></i>
            <span>资产管理</span>
          </template>
          <el-menu-item v-if="user?.role==='admin'||user?.role==='superAdmin'" index="/asset/building">楼宇机房管理</el-menu-item>
          <el-menu-item v-if="user?.role==='admin'||user?.role==='superAdmin'" index="/asset/device">终端设备管理</el-menu-item>
          <el-menu-item v-if="user?.role==='admin'||user?.role==='superAdmin'" index="/alert/list">行为告警中心</el-menu-item>
          <el-menu-item v-if="user?.role==='superAdmin'" index="/system/role"><span>权限管理</span></el-menu-item>
          <el-menu-item v-if="user?.role==='superAdmin'" index="/dispose/operation"><span>处置中心</span></el-menu-item>
        </el-sub-menu>
      </el-menu>
    </el-aside>

    <!-- 右侧内容区（头部+主内容） -->
    <el-container>
      <el-header class="header">
        <div class="header-title">校园EDR智能端点检测与响应平台</div>
        <div class="user-info">
          <span>{{ user?.username }}</span>
          <el-button type="danger" @click="reLogin">退出登录</el-button>
        </div>
      </el-header>
      <el-main class="main-content">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup>
import { onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { getStorage, removeStorage } from '../../utils/storage';
import { ElMessage } from 'element-plus'

const router = useRouter()
const user = ref(null);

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

<!-- 关键：移除scoped，让样式全局生效（仅布局组件这么做） -->
<style>
/* 全局布局样式 */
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

/* 菜单样式 */
.el-menu-vertical-demo {
  height: 100%;
  border-right: none;
}
</style>