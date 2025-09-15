// src/pages/Products.jsx
import React, { useState, useEffect } from 'react'
import { useTenant } from '../contexts/TenantContext'
import { apiService } from '../services/api'
import { Search, Package, Tag, Eye, EyeOff, Filter } from 'lucide-react'

const Products = () => {
  const { tenantId } = useTenant()
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [availabilityFilter, setAvailabilityFilter] = useState('')
  const [vendorFilter, setVendorFilter] = useState('')
  const [vendors, setVendors] = useState([])
  const [pagination, setPagination] = useState({
    total: 0,
    limit: 20,
    offset: 0
  })

  useEffect(() => {
    if (tenantId) {
      fetchProducts()
    }
  }, [tenantId, pagination.offset, availabilityFilter, vendorFilter])

  const fetchProducts = async () => {
    try {
      setLoading(true)
      const params = {
        limit: pagination.limit,
        offset: pagination.offset,
        search: searchTerm || undefined
      }
      
      if (availabilityFilter) {
        params.availableForSale = availabilityFilter === 'available'
      }

      if (vendorFilter) {
        params.vendor = vendorFilter
      }

      const data = await apiService.getProducts(tenantId, params)
      setProducts(data.products || [])
      setPagination(prev => ({ ...prev, total: data.pagination?.total || 0 }))

      // Extract unique vendors for filter dropdown
      const uniqueVendors = [...new Set(data.products?.map(p => p.vendor) || [])]
      setVendors(uniqueVendors)
    } catch (error) {
      console.error('Failed to fetch products:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = (e) => {
    e.preventDefault()
    setPagination(prev => ({ ...prev, offset: 0 }))
    fetchProducts()
  }

  const handlePageChange = (newOffset) => {
    setPagination(prev => ({ ...prev, offset: newOffset }))
  }

  const formatPrice = (priceRange) => {
    const minAmount = priceRange?.min?.amount || 0
    const maxAmount = priceRange?.max?.amount || 0
    const currency = priceRange?.min?.currencyCode || 'INR'
    
    if (minAmount === maxAmount) {
      return `${currency} ${minAmount}`
    }
    return `${currency} ${minAmount} - ${currency} ${maxAmount}`
  }

  const getAvailabilityStatus = (product) => {
    if (!product.availableForSale) {
      return { text: 'Unavailable', color: 'bg-red-100 text-red-800', icon: EyeOff }
    }
    if (product.totalInventory === 0) {
      return { text: 'Out of Stock', color: 'bg-yellow-100 text-yellow-800', icon: EyeOff }
    }
    return { text: 'Available', color: 'bg-green-100 text-green-800', icon: Eye }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Products</h1>
        <div className="text-sm text-gray-500">
          {pagination.total} total products
        </div>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="flex flex-col lg:flex-row gap-4">
          <form onSubmit={handleSearch} className="flex-1 flex gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search products, vendors, or tags..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <button type="submit" className="btn-primary">
              Search
            </button>
          </form>
          
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-gray-400" />
              <select
                value={availabilityFilter}
                onChange={(e) => {
                  setAvailabilityFilter(e.target.value)
                  setPagination(prev => ({ ...prev, offset: 0 }))
                }}
                className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              >
                <option value="">All Products</option>
                <option value="available">Available</option>
                <option value="unavailable">Unavailable</option>
              </select>
            </div>

            <select
              value={vendorFilter}
              onChange={(e) => {
                setVendorFilter(e.target.value)
                setPagination(prev => ({ ...prev, offset: 0 }))
              }}
              className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            >
              <option value="">All Vendors</option>
              {vendors.map(vendor => (
                <option key={vendor} value={vendor}>{vendor}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Products Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {loading ? (
          [...Array(8)].map((_, i) => (
            <div key={i} className="card animate-pulse">
              <div className="w-full h-48 bg-gray-200 rounded-lg mb-4"></div>
              <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2 mb-2"></div>
              <div className="h-4 bg-gray-200 rounded w-1/4"></div>
            </div>
          ))
        ) : (
          products.map((product) => {
            const availability = getAvailabilityStatus(product)
            const StatusIcon = availability.icon
            
            return (
              <div key={product.id} className="card hover:shadow-lg transition-shadow">
                {/* Product Image */}
                <div className="w-full h-48 bg-gray-100 rounded-lg mb-4 overflow-hidden">
                  {product.images && product.images.length > 0 ? (
                    <img
                      src={product.images[0].url}
                      alt={product.images[0].altText || product.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Package className="h-16 w-16 text-gray-400" />
                    </div>
                  )}
                </div>

                {/* Product Info */}
                <div className="space-y-2">
                  <h3 className="font-semibold text-gray-900 truncate" title={product.title}>
                    {product.title}
                  </h3>
                  
                  <p className="text-sm text-gray-600">
                    by {product.vendor}
                  </p>

                  <div className="flex items-center justify-between">
                    <span className="font-bold text-lg text-gray-900">
                      {formatPrice(product.priceRange)}
                    </span>
                    <span className={`inline-flex items-center px-2 py-1 text-xs font-medium rounded-full ${availability.color}`}>
                      <StatusIcon className="h-3 w-3 mr-1" />
                      {availability.text}
                    </span>
                  </div>

                  {/* Inventory Info */}
                  <div className="flex items-center justify-between text-sm text-gray-500">
                    <span>
                      Stock: {product.totalInventory === -1 ? 'Unlimited' : product.totalInventory}
                    </span>
                    <span>
                      {product.variants?.length || 0} variant{product.variants?.length !== 1 ? 's' : ''}
                    </span>
                  </div>

                  {/* Product Tags */}
                  {product.tags && product.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {product.tags.slice(0, 3).map((tag, index) => (
                        <span
                          key={index}
                          className="inline-flex items-center px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded"
                        >
                          <Tag className="h-3 w-3 mr-1" />
                          {tag}
                        </span>
                      ))}
                      {product.tags.length > 3 && (
                        <span className="inline-flex items-center px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded">
                          +{product.tags.length - 3}
                        </span>
                      )}
                    </div>
                  )}

                  {/* Product Type */}
                  {product.productType && (
                    <div className="text-xs text-gray-500 capitalize">
                      {product.productType}
                    </div>
                  )}
                </div>
              </div>
            )
          })
        )}
      </div>

      {products.length === 0 && !loading && (
        <div className="text-center py-12">
          <Package className="mx-auto h-16 w-16 text-gray-400 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No products found</h3>
          <p className="text-gray-500">Try adjusting your search or filters.</p>
        </div>
      )}

      {/* Pagination */}
      {pagination.total > pagination.limit && (
        <div className="flex items-center justify-between border-t border-gray-200 bg-white px-4 py-3 sm:px-6 mt-6">
          <div className="flex flex-1 justify-between sm:hidden">
            <button
              onClick={() => handlePageChange(Math.max(0, pagination.offset - pagination.limit))}
              disabled={pagination.offset === 0}
              className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            <button
              onClick={() => handlePageChange(pagination.offset + pagination.limit)}
              disabled={pagination.offset + pagination.limit >= pagination.total}
              className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
          <div className="hidden sm:flex sm:flex-1 sm:items-center sm:justify-between">
            <div>
              <p className="text-sm text-gray-700">
                Showing{' '}
                <span className="font-medium">{pagination.offset + 1}</span>
                {' '}to{' '}
                <span className="font-medium">
                  {Math.min(pagination.offset + pagination.limit, pagination.total)}
                </span>
                {' '}of{' '}
                <span className="font-medium">{pagination.total}</span>
                {' '}results
              </p>
            </div>
            <div>
              <nav className="isolate inline-flex -space-x-px rounded-md shadow-sm">
                <button
                  onClick={() => handlePageChange(Math.max(0, pagination.offset - pagination.limit))}
                  disabled={pagination.offset === 0}
                  className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Previous
                </button>
                <button
                  onClick={() => handlePageChange(pagination.offset + pagination.limit)}
                  disabled={pagination.offset + pagination.limit >= pagination.total}
                  className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed ml-2"
                >
                  Next
                </button>
              </nav>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Products