import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { GoogleOAuthProvider } from '@react-oauth/google' // Import this
import './index.css'
import App from './App.jsx'

// Replace the string below with your actual Client ID from Google Cloud Console
const CLIENT_ID = "912770435976-k6irh7r0mkn1dqpvm8hqdhkruqq6seif.apps.googleusercontent.com"

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <GoogleOAuthProvider clientId={CLIENT_ID}>
      <App />
    </GoogleOAuthProvider>
  </StrictMode>,
)