import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { Amplify } from 'aws-amplify'
import { AWS_CONFIG } from './config/aws.config'
import App from './App.jsx'
import './index.css'

// Initialize Amplify for Cognito Auth
// If userPoolId is not configured, it won't crash but auth will fail.
if (AWS_CONFIG.Auth.Cognito.userPoolId !== 'us-east-1_xxxxxxxxx') {
  Amplify.configure({
    Auth: {
      Cognito: {
        userPoolId: AWS_CONFIG.Auth.Cognito.userPoolId,
        userPoolClientId: AWS_CONFIG.Auth.Cognito.userPoolClientId,
      }
    }
  });
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
