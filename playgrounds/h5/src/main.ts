import { createApp } from 'vue'
import ShwMui from '@shwkj/shw-mui-h5'
import '@shwkj/shw-mui-h5/style.css'
import App from './App.vue'
import { initTheme } from './theme'
import { initRouter } from './router'

initTheme()
initRouter()
createApp(App).use(ShwMui).mount('#app')
