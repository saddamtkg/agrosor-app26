// অ্যাপ এখান থেকে শুরু হয়। এখানে কিছু বদলানোর দরকার নেই।
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
