<!-- 开发告警中心列表页面 -->

<template>
  <div class="alert-container">
    <div class="page-title">行为警告中心</div>
     <el-form :inline="true" :model="query" class="query-form">
    <el-form-item label="风险级别" >
      <el-select v-model="query.level" placeholder="全部级别" style="width: 180px">
        <el-option label="全部" value=""/>
        <el-option label="高危" value="high"/>
        <el-option label="中危" value="middle"/>
        <el-option label="低危" value="low"/>
      </el-select>
    </el-form-item>
    <el-form-item label="处理状态" >
      <el-select v-model="query.status" placeholder="全部状态" style="width: 180px">
        <el-option label="全部" value=""/>
        <el-option label="待处理" value="pending"/>
        <el-option label="处理中" value="processing"/>
        <el-option label="已处理" value="finished"/>
      </el-select>
    </el-form-item>
    <el-form-item label="告警类型" >
      <el-select v-model="query.type" placeholder="全部类型" style="width: 180px">
        <el-option label="全部" value=""/>
        <el-option label="违规改IP" value="ip_change"/>
        <el-option label="违规装软件" value="software_install"/>
        <el-option label="关闭还原卡" value="card_off"/>
        <el-option label="异常失联" value="net_out"/>
      </el-select>
    </el-form-item>

    <el-form-item >
      <el-button  @click="resetQuery">重置</el-button>
    </el-form-item>
  </el-form>

  <!-- 告警列表 -->
  <el-table :data="tableData" border  style="width: 100%" empty-text="暂无告警数据" >
    <el-table-column prop="happenTime" label="告警时间" width="280" />
    <el-table-column prop="message" label="告警信息" min-width="280" />
    <el-table-column prop="levelText" label="风险级别" width="100" >
      <template #default="scope">
        <el-tag 
        :type="
        scope.row.level === 'high'? 'danger' :
        scope.row.level ==='middle'? 'warning': 'info'
        "
        >{{ scope.row.levelText }}</el-tag>
      </template>
    </el-table-column>
    <el-table-column prop="statusText" label="处理状态" width="120" >
      <template #default="scope">
          <el-tag
            :type="
              scope.row.status === 'pending' ? 'warning' :
              scope.row.status === 'processing' ? 'primary' : 'success'
            "
          >
            {{ scope.row.statusText }}
          </el-tag>
        </template>
    </el-table-column>
    
    <el-table-column prop="deviceName" label="设备名称" width="180" />
    <el-table-column prop="ip" label="设备IP" width="160" />
    <el-table-column prop="roomName" label="所属机房" width="180" />
    <el-table-column label="操作" width="220">
      <template #default="scope">
        <el-button size="small" @click="openDetail(scope.row)">查看详情</el-button>
        <el-button size="small" type="primary" @click="updateStatus(scope.row, 'processing')">处理中</el-button>
        <el-button size="small" type="success" @click="updateStatus(scope.row, 'finished')">已处理</el-button>
      </template>
    </el-table-column>

  </el-table>

 <!-- 告警详细弹窗 -->
   <el-dialog v-model="detailVisible" width="600px" title="告警详情">
    <div class="detail-box" v-if="currentAlarm">
      <p><span class="label">告警ID：</span>{{ currentAlarm.id }}</p>
        <p><span class="label">告警时间：</span>{{ currentAlarm.happenTime }}</p>
        <p><span class="label">告警类型：</span>{{ currentAlarm.typeText }}</p>
        <p><span class="label">风险级别：</span>{{ currentAlarm.levelText }}</p>
        <p><span class="label">处理状态：</span>{{ currentAlarm.statusText }}</p>
        <p><span class="label">设备名称：</span>{{ currentAlarm.deviceName }}</p>
        <p><span class="label">设备IP：</span>{{ currentAlarm.ip }}</p>
        <p><span class="label">所属机房：</span>{{ currentAlarm.roomName }}</p>
        <p><span class="label">告警描述：</span>{{ currentAlarm.message }}</p>
    </div>
   </el-dialog>
  </div>
</template>


<script setup>
import { onMounted,ref,computed} from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { getStorage } from '../../utils/storage';
import { getAlarmListByUser, updateAlarmStatus,STATUS } from '../../mock/data/alert';

const router=useRouter();
const rawData=ref([]); // 原始数据
const query = ref({ level: '', status: '', type: '' })

// 详情弹窗
const detailVisible = ref(false)
const currentAlarm = ref(null)



// 第一步
// 加载数据
const loadData=()=>{
  const user=getStorage('user');
  if(!user){
    router.push('/login');
    return;
  }
  rawData.value = []; 
  rawData.value=getAlarmListByUser(user);
}

// 筛选后数据
const tableData=computed(()=>{
  let data=[...rawData.value]
  // 选择了筛选条件才过滤
  if(query.value.level){
    data=data.filter(item=>item.level===query.value.level)
  }
  if(query.value.status){
    data=data.filter(item=>item.status===query.value.status)
  }
  if(query.value.type){
    data=data.filter(item=>item.type===query.value.type)
  }
  return data;
})


// 重置查询
const resetQuery=()=>{
  query.value={ level: '', status: '', type: '' }
  loadData()
  ElMessage.info('查询条件已重置')
}

// 第二步
// 打开详情
const openDetail=(row)=>{
  currentAlarm.value=row
  detailVisible.value=true

}

// 更新告警状态
const updateStatus=(row,status)=>{
  const res=updateAlarmStatus(row.id,status)
  if(res){
    ElMessage.success('更新成功')
    loadData();
  }else{
    ElMessage.error('更新失败')
  }
}
onMounted(loadData)
</script>