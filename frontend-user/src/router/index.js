import { createRouter, createWebHashHistory } from 'vue-router'
import Home from '../views/Home.vue'
import MusicDetail from '../views/MusicDetail.vue'
import MyRatings from '../views/MyRatings.vue'

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/', name: 'Home', component: Home },
    { path: '/music/:id', name: 'MusicDetail', component: MusicDetail },
    { path: '/my-ratings', name: 'MyRatings', component: MyRatings }
  ]
})

export default router
