// src/components/Navbar.jsx
import React from 'react'
import { useUser } from '@clerk/clerk-react'
import { useTenant } from '../contexts/TenantContext'
import { Menu, Store } from 'lucide-react'

const Navbar = ({ onMenuClick }) => {
  const { user } = useUser()
  const { tenantName } = useTenant()

  return (
    <header className="bg-white shadow-sm border-b border-gray-200">
      <div className="flex items-center justify-between h-16 px-4 md:px-6">
        <div className="flex items-center">
          <button
            onClick={onMenuClick}
            className="lg:hidden rounded-md p-2 inline-flex items-center justify-center text-gray-400 hover:text-gray-500 hover:bg-gray-100"
          >
            <Menu className="h-6 w-6" />
          </button>
          
          <div className="flex items-center ml-4 lg:ml-0">
            <Store className="h-5 w-5 text-gray-500 mr-2" />
            <span className="text-sm font-medium text-gray-900">{tenantName}</span>
          </div>
        </div>

        <div className="flex items-center space-x-4">
          <div className="flex items-center">
            <img
              className="h-8 w-8 rounded-full"
              src={user?.profileImageUrl || `https://ui-avatars.com/api/?name=${user?.fullName || 'User'}&background=0ea5e9&color=fff`}
              alt={user?.fullName || 'User'}
            />
            <span className="ml-3 text-sm font-medium text-gray-900 hidden sm:block">
              {user?.fullName || user?.emailAddresses?.[0]?.emailAddress}
            </span>
          </div>
        </div>
      </div>
    </header>
  )
}

export default Navbar