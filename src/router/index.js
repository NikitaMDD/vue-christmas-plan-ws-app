import { createRouter, createWebHistory } from 'vue-router'

import Login from '../views/Login.vue'
import ToDo from '../views/ToDo.vue'

const routes = [
    {
        path: '/',
        name: 'Login',
        component: Login
    },
    {
        path: '/ToDo',
        name: 'ToDo',
        component: ToDo
    }
]

const router = createRouter({
    history: createWebHistory(),
    routes
})

export default router