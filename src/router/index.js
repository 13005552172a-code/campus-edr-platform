import { ElMessage } from "element-plus";
import { createRouter,createWebHistory } from "vue-router";

const router=createRouter({
  history:createWebHistory(),
  routes:[
    {
      path:'/',redirect:"/dashboard"
    },
    {
      path:"/login",name:'Login',component:()=>import("../views/auth/Login.vue"),
      meta:{islogin:false}// 不需要登录
    },// 登录
    {
      path:'/register',name:'Register',component:()=>import("../views/auth/Register.vue"),
      meta:{islogin:false}// 不需要登录
    },// 注册页
    {
      path:'/dashboard',name:'Dashboard',component:()=>import("../views/dashboard/Index.vue"),
      meta:{islogin:true}// 需要登录
    },//态势大盘
    {
      path:'/system/role',
      name:'Role',
      component:()=>import("../views/system/Role.vue"),
      meta:{
        islogin:true,
        requiresSuperAdmin:true// 需要超级管理员权限
      }
    },
    {
      // 楼宇信息
      path:'/asset/building',
      name:'Building',
      component:()=>import('../views/asset/Building.vue'),
      meta:{
        islogin:true,
      }
    },
    {
      // 设备信息
      path:'/asset/device',
      name:'device',
      component:()=>import('../views/asset/Device.vue'),
      meta:{
        islogin:true,
      }
    },
    {
      // 告警中心
      path:'/alert/list',
      name:'AlertList',
      component:()=>import('../views/alert/List.vue'),
      meta:{islogin:true}
    },
    {
      // 模拟处置中心
      path:'/dispose/operation',
      name:'DisposeOperation',
      component:()=>import('../views/dispose/Operation.vue'),
      meta:{requiresSuperAdmin:true}
    },
    {
      // 可视化展示中心
      path:'/GlobalChart',
      name:'GlobalChart',
      component:()=>import('../components/GlobalChart.vue'),
      meta:{islogin:true}
    },
    // 404页面
    {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: () => import('@/views/error/NotFound.vue'),
    meta: { requiresAuth: false }
    },
    
    
  ]
}
)

router.beforeEach((to, from,next) => {
  const user=JSON.parse(localStorage.getItem(`campus_edr_user`))
  if(to.meta.isLogin && !user){// 需要登录 并且 未登录
    next(`/login`)
  }
  else if(to.meta.requiresSuperAdmin && user?.role!=='superAdmin'){
    ElMessage.error(`无权限登录`)
    next(`/dashboard`)
  }
  else{
    next()
  }
})
export default router