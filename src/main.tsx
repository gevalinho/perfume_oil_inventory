import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './styles/globals.css'

console.log('🟠 main.tsx v5.0.0 - SIMPLIFIED')

const root = document.getElementById('root')
if (!root) {
  throw new Error('Root element not found!')
}

console.log('🟠 Rendering App directly (AuthProvider moved inside App)...')

ReactDOM.createRoot(root).render(<App />)

console.log('🟠✅ Done')
