<template>
  <div ref="chartRef" :style="{ height: height, width: '100%' }" class="chart-container"></div>
</template>

<script setup>
import { ref, onMounted, watch, onUnmounted, nextTick } from 'vue'
import * as echarts from 'echarts'

const props = defineProps({
  option: {
    type: Object,
    required: true
  },
  height: {
    type: String,
    default: '300px'
  }
})

const chartRef = ref(null)
let chartInstance = null

// 初始化图表（加nextTick确保DOM渲染完成）
const initChart = async () => {
  if (!chartRef.value) return
  await nextTick() // 等待DOM更新
  chartInstance = echarts.init(chartRef.value)
  // 加默认配置防止空数据
  const defaultOption = {
    tooltip: { trigger: 'item' },
    series: [{ type: 'pie', data: [] }]
  }
  chartInstance.setOption({ ...defaultOption, ...props.option })
}

// 响应式变化
const resizeChart = () => {
  chartInstance?.resize()
}

// 配置更新
watch(
  () => props.option,
  async (newOpt) => {
    if (!chartInstance) return
    await nextTick()
    chartInstance.setOption(newOpt, true) // 重置并更新配置
  },
  { deep: true }
)

onMounted(async () => {
  await initChart()
  window.addEventListener('resize', resizeChart)
})

onUnmounted(() => {
  window.removeEventListener('resize', resizeChart)
  chartInstance?.dispose()
})
</script>

