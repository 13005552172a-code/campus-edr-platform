<!-- 楼宇管理 -->
<template>
  <div class="building-container">
    <div class="page-title">楼宇 &机房管理</div>
    <el-row :gutter="20">
    <el-col :span="8">
      <div class="building-list">楼宇列表</div>
        <el-tag class="building-tag" type="success" size="large" @click="handleBuildingClick(item)" v-for="item in filteredBuildingList"
          :key="item.id">{{ item.name }}-{{ item.desc }}</el-tag>
    </el-col>

    <el-col :span="16">
      <el-tag style="margin-bottom: 20px;" type="primary" size="large" class="panel-list">
        机房列表 -{{ currentBuilding?.name||'请选择楼宇' }}
      </el-tag>
        <el-table :data="filteredRoomList" border stripe >
        <el-table-column prop="name" label="机房名称" width="180" />
        <el-table-column prop="floor" label="楼层" width="180" />
        <el-table-column prop="capacity" label="机位容量" width="120"/>
        <el-table-column prop="adminId" label="负责管理员ID" />
    </el-table>
    </el-col>
  </el-row>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router';
import { getStorage } from '../../utils/storage';
import { buildingList, roomList } from '../../mock/data/asset';
const router = useRouter();
const currentBuilding = ref(null)
const user = ref(null)

// 检查用户登录
onMounted(() => {
  const storedUser = getStorage('user')
  if(!storedUser) {
    router.push('/login')
    return
  }
  user.value = storedUser
})

// 根据用户角色过滤楼宇列表
const filteredBuildingList = computed(() => {
  if (!user.value) return []
  
  if(user.value.role === 'superAdmin') {
    // 超级管理员显示所有楼宇（3个）
    return buildingList
  }
  
  if(user.value.role === 'admin') {
    // 管理员只显示其管理的楼宇（1个）
    const buildingName = user.value.manageScope.building
    const building = buildingList.find(b => b.name === buildingName)
    return building ? [building] : []
  }
  
  return []
})

// 根据当前选中的楼宇过滤机房列表
const filteredRoomList = computed(() => {
  if (!currentBuilding.value) return []
  return roomList.filter(item => item.buildingId === currentBuilding.value.id)
})

// 点击楼宇列表
const handleBuildingClick = (item) => {
  currentBuilding.value = item
}
</script>


<style scoped>

.building-tag{
  cursor: pointer;
}
</style>