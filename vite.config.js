import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  },
  server: {
    port: 5173,
    host: '127.0.0.1',
    watch: {
      // 编辑器/补丁工具会在源码目录旁生成 .tmpdir 临时目录，忽略它们避免文件监听报 EBUSY
      ignored: [
        '**/node_modules/**',
        '**/dist/**',
        '**/docs/**',
        '**/.git/**',
        '**/.*.tmpdir/**',
        '**/*.tmp',
        '**/*.pdf',
        '**/*.docx'
      ]
    }
  },
  css: {
    preprocessorOptions: {
      scss: {
        api: 'modern-compiler'
      }
    }
  }
})
