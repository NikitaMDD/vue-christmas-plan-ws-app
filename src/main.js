import { createApp } from 'vue'
import './style.css'
import App from './App.vue'
import router from './router'
// import './assets/fonts/Comfortaa.css'
// import './assets/fonts/Jura.css'
// import './assets/fonts/Bitter.css'


const app = createApp(App)

app.use(router)
app.mount('#app')