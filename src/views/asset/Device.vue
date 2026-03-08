<!-- 设备管理 -->
<template>
  <div class="device-container">
    <div class="page-title">终端设备管理</div>
    
    <el-form :model="query" class="query-from" :inline="true">
    <el-form-item label="设备状态">
  <el-select v-model="query.status" placeholder="Select" style="width: 240px">
    <el-option label="全部" value=""/>
    <el-option label="在线" value="online"/>
    <el-option label="离线" value="offline"/>
    <el-option label="异常" value="warning"/>
  </el-select>
    </el-form-item>
  <el-form-item >

    <el-button type="primary" @click="resetQuery">重置</el-button>
  </el-form-item>
  </el-form>

    <el-table 
      :data="tableData"  
      show-empty="false"
      style="width: 100%;margin-top: 10px;">
      <el-table-column label="设备名称" prop="name" min-width="180"/>
      <el-table-column label="IPd地址" prop="ip"  width="160"/>
      <el-table-column label="操作系统" prop="system"  width="160"/>
      <el-table-column label="状态" prop="status" width="120">
        <template #default="scope">
          <el-tag :type="scope.row.status==='online'
          ?'success':scope.row.status==='offline'
          ?'info':'danger'">
          {{
            scope.row.status==='online'?'在线':
            scope.row.status==='offline'?'离线':'异常'
          }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="roomId" label="所属机房" min-width="160" />
    </el-table>

    <el-pagination 
    v-model:current-page="Page"
    v-model:page-size="pageSize"
      :total="total"
      layout="total, sizes, prev, pager, next, jumper"
      style="text-align: right; margin-top: 20px;"
    />
  </div>
</template>

<script setup>
import {ref,onMounted,computed} from "vue"
import { useRouter } from "vue-router";
import { getStorage } from "../../utils/storage";
import { getDeviceListByUser } from "../../mock/data/asset";
const router = useRouter();
const Page=ref(1)
const pageSize=ref(20)
const rawData=ref([])//原始数据
const query=ref({status:''})

// 加载数据
const loadData=()=>{
  const user=getStorage(`user`)
  if(!user){
    router.push('/login')
    return
  }
  rawData.value=getDeviceListByUser(user)
}
// 筛选后的数据
const tableData=computed(()=>{
 // 第一步：筛选数据
  let data = rawData.value.filter(item => !query.value.status || item.status === query.value.status)
  //!query.value.status是保证还没有选择状态，正常来说是!false=true,或逻辑只要一个为 true，整个条件就为 true；
  // 结果：不管 item.status 是什么，所有数据都被保留（这就是 “没选状态就保留所有数据”）。
  // 第二步：分页切割（一行搞定）
  return data.slice((Page.value-1)*pageSize.value, Page.value*pageSize.value)
})
// 页面总数
const total = computed(() => rawData.value.filter(item => !query.value.status || item.status === query.value.status).length)// 不分页和分页的总数据

// 重置数据
const resetQuery=()=>{
  query.value.status='',
  loadData()
}
onMounted(()=>{
  loadData()
})
</script>