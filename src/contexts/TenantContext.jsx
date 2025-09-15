// src/contexts/TenantContext.jsx
import React, { createContext, useContext, useState, useEffect } from 'react'
import { useUser } from '@clerk/clerk-react'

const TenantContext = createContext()

export const useTenant = () => {
  const context = useContext(TenantContext)
  if (!context) {
    throw new Error('useTenant must be used within a TenantProvider')
  }
  return context
}

export const TenantProvider = ({ children }) => {
  const { user } = useUser()
  const [tenantId, setTenantId] = useState(null)
  const [tenantName, setTenantName] = useState('Default Store')

  useEffect(() => {
    if (user) {
      // Get tenant_id from user metadata or use default
      const userTenantId = user.publicMetadata?.tenantId || 
                          user.organizationMemberships?.[0]?.organization?.slug ||
                          import.meta.env.VITE_DEFAULT_TENANT_ID ||
                          'tenant_1'
      
      const userTenantName = user.publicMetadata?.tenantName ||
                            user.organizationMemberships?.[0]?.organization?.name ||
                            'Default Store'
      
      setTenantId(userTenantId)
      setTenantName(userTenantName)
    }
  }, [user])

  return (
    <TenantContext.Provider value={{
      tenantId,
      tenantName,
      setTenantId,
      setTenantName
    }}>
      {children}
    </TenantContext.Provider>
  )
}