<template>
  <div></div>
</template>

<script setup>
import { onMounted } from 'vue';
onMounted(async()=>{
  try{
  const res=axios.get('/user/userinfo')
  console.log('123');
  
  console.log(res)
  }catch(err){
    console.error(res);
    console.log('456');
    
  }
  
})
</script>