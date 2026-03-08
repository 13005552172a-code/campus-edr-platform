<template>
  <div class="dashboard-container">
    <div class="page-title">校园安全态势大盘</div>
    <!-- 统计卡片 -->
    <el-row :gutter="20" class="card-row">
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="label">总终端数</div>
          <div class="value">{{ statData.totalDevice }}</div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="label">在线设备</div>
          <div class="value text-success">{{ statData.onlineDevice }}</div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="label">总告警数</div>
          <div class="value text-warning">{{ statData.totalAlarm }}</div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="label">已处置</div>
          <div class="value text-primary">{{ statData.finishedAlarm }}</div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 图表区域 -->
    <el-row :gutter="20" class="chart-row">
      <el-col :span="12">
        <el-card>
          <div class="chart-title">设备状态分布</div>
          <GlobalChart :option="pieOption" height="300px" />
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card>
          <div class="chart-title">告警风险级别分布</div>
          <GlobalChart :option="ringOption" height="300px" />
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="chart-row">
      <el-col :span="12">
        <el-card>
          <div class="chart-title">近7日告警趋势</div>
          <GlobalChart :option="lineOption" height="300px" />
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card>
          <div class="chart-title">各楼宇告警分布</div>
          <GlobalChart :option="barOption" height="300px" />
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>


<script setup>
import {ref,onMounted,computed} from 'vue';
import { useRouter } from 'vue-router';
import {getStorage} from '../../utils/storage';
import GlobalChart from '../../components/GlobalChart.vue';//可视化
import { getDeviceListByUser } from '../../mock/data/asset';
import { getAlarmListByUser } from '../../mock/data/alert';
import { getDisposeListByUser } from '../../mock/data/dispose';

const user=ref(null)
const deviceList=ref([])
const alarmList=ref([])
const disposeList=ref([])
const router=useRouter()
// 加载各模块数据
const LoadAllData=()=>{
  user.value=getStorage('user')
  if(!user.value) {
    router.push('/login')
    return
  }
  deviceList.value=getDeviceListByUser(user.value)
  alarmList.value=getAlarmListByUser(user.value)
  disposeList.value=getDisposeListByUser(user.value)
}

// 统计数据
const statData=computed(()=>{
  const totalDevice=deviceList.value.length
  const onlineDevice=deviceList.value.filter(item=>item.status==='online').length
  const totalAlarm=alarmList.value.length
  const finishedAlarm=alarmList.value.filter(item=>item.status==='finished').length
  return {
    totalDevice,
    onlineDevice,
    totalAlarm,
    finishedAlarm
  }
})

// 设置状态饼图
const pieOption=computed(()=>({
  tooltip:{trigger:'item'},
  series: [
    {
      name: '设备状态',
      type: 'pie',
      radius: '60%',
      data: [
        { name: '在线', value: deviceList.value.filter(d => d.status === 'online').length },
        { name: '离线', value: deviceList.value.filter(d => d.status === 'offline').length },
        { name: '异常', value: deviceList.value.filter(d => d.status === 'warning').length }
      ].filter(item => item.value > 0),
      color: ['#67c23a', '#909399', '#f56c6c']
    }
  ]
}))

// 告警级别环形图
const ringOption = computed(() => ({
  tooltip: { trigger: 'item' },
  series: [
    {
      name: '风险级别',
      type: 'pie',
      radius: ['40%', '70%'],
      data: [
        { name: '高危', value: alarmList.value.filter(a => a.level === 'high').length },
        { name: '中危', value: alarmList.value.filter(a => a.level === 'middle').length },
        { name: '低危', value: alarmList.value.filter(a => a.level === 'low').length }
      ].filter(item => item.value > 0),
      color: ['#f56c6c', '#e6a23c', '#909399']
    }
  ]
}))


// 近7日趋势（模拟日期）
const lineOption = computed(() => {
  const days = [...Array(7)].map((_, i) => {
    const d = new Date()
    d.setDate(d.getDate() - 6 + i)
    return `${d.getMonth() + 1}/${d.getDate()}`
  })
  const counts = days.map(() => Math.floor(Math.random() * 15))
  return {
    tooltip: { trigger: 'axis' },
    xAxis: { type: 'category', data: days },
    yAxis: { type: 'value' },
    series: [{ name: '告警数', type: 'line', data: counts, smooth: true }]
  }
})

// 楼宇告警柱状图
const barOption = computed(() => {
  const buildings = ['A01栋', 'A02栋', 'A03栋']
  const counts = buildings.map(
    bn => alarmList.value.filter(a => a.buildingName === bn).length
  )
  return {
    tooltip: { trigger: 'axis' },
    xAxis: { type: 'category', data: buildings },
    yAxis: { type: 'value' },
    series: [{ type: 'bar', data: counts, itemStyle: { color: '#409eff' } }]
  }
})

onMounted(()=>LoadAllData())

</script>






<!-- 态势大盘 需要登录 
 <template>
  <div class="dashboard">
    <h1>校园安全态势大盘</h1>
    <div class="btn-group">
      <el-button type="primary"
       v-if="user?.role==='superAdmin'" @click="goRoleManager">权限管理</el-button>
    </div>

     <el-button type="danger" @click="reLogin">退出登录</el-button>
     <div class="user-info">
      当前登录角色：{{ user?.role }}-{{ user?.name }}
      <span v-if="user?.college">所属学院:{{ user.college }}</span>
      <span v-if="user?.classId">所在班级:{{ user.classId }}</span>
     </div>
      管理员楼宇信息 
      <div class="admin-building">
        <el-button @click="goBuildings"  v-if="user?.manageScope" type="warning">楼宇信息</el-button>
      </div>

      <div class="admin-device">
        <el-button @click="goDevices"  v-if="user?.manageScope" type="primary">设备状态</el-button>
      </div>
     <div class="admin-alert">
      <el-button @click="goAlerts"  v-if="user?.manageScope" type="primary">告警中心</el-button>
     </div>
     <div class="admin-operation">
      <el-button @click="gooperation"  v-if="user?.manageScope" type="primary">处置中心</el-button>
     </div>
  </div>
</template> -->


<!-- <script setup>
import { onMounted, ref } from 'vue';
import { getStorage,removeStorage } from '../../utils/storage'; 
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus'
const router=useRouter()
const user=ref(null);
// 渲染前获取信息
onMounted(()=>{
   user.value=getStorage('user');
  if(!user.value){
    router.push('/login');
  }
})
const goRoleManager=()=>{
  router.push('/system/role');
  ElMessage.success('跳转成功');
}

const goBuildings=()=>{
  router.push('/asset/building');
  ElMessage.success('跳转成功');
}

const goDevices=()=>{
  router.push('/asset/device');
  ElMessage.success('跳转成功');
}
const goAlerts=()=>{
  router.push('/alert/list');
  ElMessage.success('跳转成功');
}

const gooperation=()=>{
  router.push('/dispose/operation');

}

// 退出登录
const reLogin=()=>{
  removeStorage('user');
  ElMessage.success('退出成功');
  router.push('/login');
}

</script> -->