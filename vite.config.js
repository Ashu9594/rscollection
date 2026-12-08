import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
export default defineConfig({ base: '/rscollection/', plugins: [vue()], server: { port: 5199 } })
