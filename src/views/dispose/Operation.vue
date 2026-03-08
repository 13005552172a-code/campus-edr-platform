<template>
  <div class="dispose-container">
    <div class="page-title">模拟处置中心</div>
    <el-form :inline="true" :model="query" class="query-form">
    <el-form-item label="处置类型" >
      <el-select v-model="query.type" placeholder="全部级别" style="width: 180px">
        <el-option label="全部" value=""/>
        <el-option label="远程锁屏" value="lock_screen"/>
        <el-option label="镜像恢复" value="system_restore"/>
        <el-option label="加入白名单" value="whitelist"/>
        <el-option label="忽略告警" value="ignore"/>
      </el-select>
    </el-form-item>
    <el-form-item label="执行状态" >
      <el-select v-model="query.status" placeholder="全部状态" style="width: 180px">
        <el-option label="全部" value=""/>
        <el-option label="待执行" value="wait"/>
        <el-option label="执行成功" value="success"/>
        <el-option label="执行失败" value="fail"/>
      </el-select>
    </el-form-item>
    <el-form-item >
      <el-button  @click="resetQuery">重置</el-button>
    </el-form-item>
  </el-form>

    <el-table :data="tableData" border  style="width: 100%" empty-text="暂无数据" >
    <el-table-column prop="operateTime" label="处置时间" width="280" />
    <el-table-column prop="operator" label="操作人员" min-width="280" />
    <el-table-column prop="disposeTypeText" label="处置类型" width="100" />
    <el-table-column prop="statusText" label="处置状态" width="120" >
      <template #default="scope">
        <el-tag
            :type="
              scope.row.status === 'success' ? 'success' :
              scope.row.status === 'fail' ? 'danger' : 'warning'
            "
          >{{ scope.row.statusText }}</el-tag>
      </template>
    </el-table-column>
    
    <el-table-column prop="deviceName" label="设备名称" width="180" />
    <el-table-column prop="ip" label="设备IP" width="160" />
    <el-table-column prop="roomName" label="所属机房" width="180" />
    <el-table-column prop="remark" label="备注说明" min-width="150" />
    <el-table-column label="操作" width="220">
      <template #default="scope">
        <el-button size="small" @click="openDetail(scope.row)">查看详情</el-button>
      </template>
    </el-table-column>

  </el-table>

  <!-- 快捷处置弹窗（从告警发起处置） -->
    <el-dialog v-model="disposeVisible" title="模拟处置操作" width="600px">
      <div v-if="currentAlarm" class="dispose-box">
        <p><b>告警信息：</b>{{ currentAlarm.message }}</p>
        <p><b>设备：</b>{{ currentAlarm.deviceName }} / {{ currentAlarm.ip }}</p>

        <el-form :model="disposeForm" label-width="100px" style="margin-top:20px">
          <el-form-item label="选择处置方式" prop="type">
            <el-select v-model="disposeForm.type" placeholder="请选择">
              <el-option label="远程锁屏" value="lock_screen" />
              <el-option label="镜像恢复" value="system_restore" />
              <el-option label="加入白名单" value="whitelist" />
              <el-option label="忽略告警" value="ignore" />
            </el-select>
          </el-form-item>
          <el-form-item label="备注说明">
            <el-input v-model="disposeForm.remark" type="textarea" rows="3" />
          </el-form-item>
        </el-form>

        <div style="text-align:right;margin-top:20px">
          <el-button @click="disposeVisible = false">取消</el-button>
          <el-button type="primary" @click="confirmDispose">确认执行</el-button>
        </div>
      </div>
    </el-dialog>

    <!-- 处置详情弹窗 -->
    <el-dialog v-model="detailVisible" title="处置详情" width="600px">
      <div v-if="currentRecord" class="detail-box">
        <p><span class="label">处置ID：</span>{{ currentRecord.disposeId }}</p>
        <p><span class="label">关联告警：</span>{{ currentRecord.alarmId }}</p>
        <p><span class="label">处置类型：</span>{{ currentRecord.disposeTypeText }}</p>
        <p><span class="label">执行状态：</span>{{ currentRecord.statusText }}</p>
        <p><span class="label">设备信息：</span>{{ currentRecord.deviceName }} / {{ currentRecord.ip }}</p>
        <p><span class="label">机房：</span>{{ currentRecord.roomName }}</p>
        <p><span class="label">操作人员：</span>{{ currentRecord.operator }}</p>
        <p><span class="label">处置时间：</span>{{ currentRecord.operateTime }}</p>
        <p><span class="label">备注：</span>{{ currentRecord.remark || '无' }}</p>
      </div>
    </el-dialog>
  </div>
</template>




<script setup>
import {ref,onMounted,computed} from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { getStorage } from '../../utils/storage';
import {
  getDisposeListByUser,
  createDispose,
  DISPOSE_TYPE
} from '@/mock/data/dispose'
const router=useRouter();
const query=ref({type:'',status:''})
const rawData=ref([])



// 新知识点

// 处置弹窗
const disposeVisible=ref(false)// 处置弹窗是否显示
const currentAlarm=ref(null)
const disposeForm=ref({type:'',remark:''})


// 打开处置弹窗（外部/警告页调用）
const openDispose=(alarm)=>{
  currentAlarm.value=alarm
  disposeForm.value={type:'',remark:''}
  disposeVisible.value=true
}

const confirmDispose=()=>{
  if(!disposeForm.value.type){
    ElMessage.warning('请选择处置类型')
    return
  }
  const res=createDispose(
    currentAlarm.value.id,
    disposeForm.value.type,
    disposeForm.value.remark
  )
  if(res){
    ElMessage.success('处置成功')
    disposeVisible.value=false
    loadData()
  }else{
    ElMessage.error('处置失败')
  }
}

// 旧知识点

// 详情弹窗
const detailVisible=ref(false)// 当前操作的记录
const currentRecord=ref(null)//判断是否点击



const loadData=()=>{
  const user=getStorage(`user`)
  if(!user){
    router.push('/login')
    return
  }
  
  rawData.value=getDisposeListByUser()
}

// 筛选数据
const tableData=computed(()=>{
  let data=[...rawData.value]
  if(query.value.type)data=data.filter(item=>item.disposeType===query.value.type)
  if(query.value.status)data=data.filter(item=>item.status===query.value.status)
  return data
})

// 重置查询条件
const resetQuery=()=>{
  query.value={type:'',status:''}
  loadData()
}


// 查看详情
const openDetail=(row)=>{
  currentRecord.value=row
  detailVisible.value=true
}
onMounted(loadData)



</script>