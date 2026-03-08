<template>
  <div class="role-container">
    <div class="page-title">账号管理 -注册审核</div>
  <el-tabs  v-model="activeTab"  type="card" class="demo-tabs">
    <el-tab-pane label="待审核账号" name="pending">
      <el-table 
      
      :data="pendList"  
      show-empty="false"
      style="width: 100%;margin-top: 10px;">
      <el-table-column label="登录账号" prop="username" width="150"/>
      <el-table-column label="真实姓名" prop="name" width="120"/>

      <el-table-column label="角色" prop="role" width="100">
        <template #default="scope">
          <el-tag :type="scope.row.role==='teacher'?'primary':'success'">
            {{ scope.row.role==='teacher'?'教师':'学生' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column 
            label="所属/班级" 
            width="180"
          >
      <template #default="scope">
            {{ scope.row.college || scope.row.classId }}
      </template>
      </el-table-column>
      <el-table-column prop="applyTime" label="申请时间" width="200" />
      <el-table-column label="操作"  width="200">
        <template #default="scope" >
          <el-button @click="handlepass(scope.row)" type="primary" size="small">通过</el-button>

          <el-button @click="handleReject(scope.row)" type="danger" size="small">驳回</el-button>
        </template>
      </el-table-column>
    </el-table>
    <div v-if="pendList.length===0" class="empty-tip">暂无待审核账号</div>
    </el-tab-pane>
    <!-- 已经审核的账号 -->

    <el-tab-pane label="已审核账号" name="reviewed">
      <el-table 
       show-empty="false"
      :data="apprList"  
      style="width: 100%;margin-top: 10px;">
      <el-table-column label="登录账号" prop="username" width="150"/>
      <el-table-column label="真实姓名" prop="name" width="120"/>

      <el-table-column label="角色" prop="role" width="100">
        <template #default="scope">
          <el-tag :type="scope.row.role==='teacher'?'primary':'success'">
            {{ scope.row.role==='teacher'?'教师':'学生' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column 
            label="所属/班级" 
            width="180"
          >
      <template #default="scope">
            {{ scope.row.college || scope.row.classId }}
      </template>
      </el-table-column>
      <el-table-column label="审核状态"  width="200">
        <template #default="scope" >
          <el-tag :type="scope.row.status==='active'?'primary':'success'">
            {{ scope.row.status==='active'?'成功':'驳回' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="reviewTime" label="审核时间" width="200" />
      <el-table-column prop="rejectReason" label="驳回原因" width="200" />
    </el-table>
    <div v-if="apprList.length===0" class="empty-tip">暂无已审核账号</div>
    </el-tab-pane>

    
  </el-tabs>
  </div>
</template>

<script setup>
import { ref,onMounted,onActivated } from 'vue';
import { reviewRegisterUser,getPendingUsers,getApprovedUsers } from '../../mock/data/user';
import { ElMessage,ElMessageBox } from 'element-plus';
import { useRouter } from 'vue-router';
import { getStorage } from '../../utils/storage';
const router = useRouter();
const activeTab=ref('pending')//当前激活的选项卡
const pendList=ref([])
const apprList=ref([])//已经审核的账号列表

// 检验是超级管理员登录
const loadData=()=>{
  const user=getStorage(`user`)
  if(!user||user.role!=='superAdmin'){
    router.push('/login')
    return
  }
  pendList.value=getPendingUsers()
  apprList.value=getApprovedUsers()
}
onMounted(loadData)//组件第一次挂载到 DOM 时触发
onActivated(loadData)//组件被激活时触发

// 审核通过
const handlepass=(row)=>{
   ElMessageBox.confirm(
    '确定要通过该账号的注册申请吗?',
    '审核确定',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    }
  )
    .then(() => {
      const res=reviewRegisterUser(row.userId,'active')
      if(res){
        ElMessage({
        type: 'success',
        message: '审核通过'
        
      })
      loadData()
      }else{
        ElMessage.error('审核失败')
      }
      
    })
}

// 审核驳回
const handleReject=(row)=>{
  ElMessageBox.prompt(
    '请输入驳回原因',
     '驳回原因', 
     {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    inputPlaceholder: '请输入驳回原因',
    type: 'warning',
  })
    .then(({ value }) => {
      if(!value){
        ElMessage.error('驳回原因不能为空')
        return
      }
      const res=reviewRegisterUser(row.userId,'rejected',value)
      if(res){
        ElMessage({
        type: 'success',
        message: `驳回成功`,
      })
      loadData()
      }else{
        ElMessage.error('驳回失败')
      }
      
    })
    

}
</script>