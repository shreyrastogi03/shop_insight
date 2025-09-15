// src/pages/Login.jsx
import React, { useEffect } from 'react'
import { useAuth, SignIn } from '@clerk/clerk-react'
import { useNavigate } from 'react-router-dom'
import { BarChart3 } from 'lucide-react'

const Login = () => {
  const { isSignedIn } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (isSignedIn) {
      navigate('/')
    }
  }, [isSignedIn, navigate])

  return (
    <div className="min-h-screen flex items-center justify-center bg-surface py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <div className="flex justify-center">
            <BarChart3 className="h-12 w-12 text-primary-600" />
          </div>
          <h2 className="mt-6 text-3xl font-bold text-gray-900">
            Shopify Insights Dashboard
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Sign in to access your store analytics
          </p>
        </div>
        
        <div className="flex justify-center">
          <SignIn 
            afterSignInUrl="/"
            appearance={{
              elements: {
                formButtonPrimary: 'bg-primary-600 hover:bg-primary-700',
                card: 'shadow-lg'
              }
            }}
          />
        </div>
      </div>
    </div>
  )
}

export default Login