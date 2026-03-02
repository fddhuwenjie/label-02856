import { createRouter, createWebHashHistory } from 'vue-router'
import Dashboard from '../views/Dashboard.vue'
import MusicManage from '../views/MusicManage.vue'
import UserManage from '../views/UserManage.vue'
import RatingManage from '../views/RatingManage.vue'

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/', name: 'Dashboard', component: Dashboard },
    { path: '/music', name: 'MusicManage', component: MusicManage },
    { path: '/users', name: 'UserManage', component: UserManage },
    { path: '/ratings', name: 'RatingManage', component: RatingManage }
  ]
})

export default router
