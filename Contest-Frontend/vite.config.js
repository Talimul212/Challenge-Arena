import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'

// Libraries that change rarely go in their own files. After an app update,
// phones keep these cached and only download the app code that changed.
const VENDOR = {
  react: ['react', 'react-dom', 'scheduler', 'react-router', 'react-router-dom', '@remix-run'],
  state: ['@reduxjs', 'redux', 'react-redux', 'redux-persist', 'immer', 'reselect', 'redux-thunk'],
  net: ['axios', 'react-toastify', 'clsx'],
}

function vendorChunk(id) {
  if (!id.includes('node_modules')) return
  const name = id.split('node_modules/').pop().split('/')
  const pkg = name[0].startsWith('@') ? `${name[0]}/${name[1]}` : name[0]
  for (const [chunk, list] of Object.entries(VENDOR)) {
    if (list.some((p) => pkg === p || pkg.startsWith(`${p}/`))) return `vendor-${chunk}`
  }
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: { output: { manualChunks: vendorChunk } },
  },
})
