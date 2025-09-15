// src/services/api.js
import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api'

// Create axios instance with default config
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Add auth token interceptor
api.interceptors.request.use((config) => {
  // Get Clerk session token and add to headers
  const token = window.Clerk?.session?.getToken?.()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error)
    
    if (error.response?.status === 401) {
      // Handle unauthorized - redirect to login
      window.location.href = '/login'
    }
    
    return Promise.reject(error)
  }
)

// Mock Data
const mockCustomers = [
  {
    id: '1',
    firstName: 'John',
    lastName: 'Doe',
    email: 'john.doe@example.com',
    createdAt: '2024-01-15T10:30:00Z',
    orders: []
  },
  {
    id: '2',
    firstName: 'Jane',
    lastName: 'Smith',
    email: 'jane.smith@example.com',
    createdAt: '2024-02-20T14:15:00Z',
    orders: []
  },
  {
    id: '3',
    firstName: 'Mike',
    lastName: 'Johnson',
    email: 'mike.johnson@example.com',
    createdAt: '2024-03-10T09:45:00Z',
    orders: []
  },
  {
    id: '4',
    firstName: 'Sarah',
    lastName: 'Williams',
    email: 'sarah.williams@example.com',
    createdAt: '2024-04-05T16:20:00Z',
    orders: []
  },
  {
    id: '5',
    firstName: 'David',
    lastName: 'Brown',
    email: 'david.brown@example.com',
    createdAt: '2024-05-12T11:10:00Z',
    orders: []
  }
]

const mockOrders = [
  {
    id: '1',
    orderNumber: '1001',
    shopifyId: 'gid://shopify/Order/1001',
    customerId: '1',
    customer: mockCustomers[0],
    totalPrice: '299.99',
    financialStatus: 'paid',
    createdAt: '2024-09-10T10:30:00Z',
    lineItems: [
      {
        id: '1',
        title: 'The Complete Snowboard',
        quantity: 1,
        price: '299.99'
      }
    ]
  },
  {
    id: '2',
    orderNumber: '1002',
    shopifyId: 'gid://shopify/Order/1002',
    customerId: '2',
    customer: mockCustomers[1],
    totalPrice: '149.99',
    financialStatus: 'pending',
    createdAt: '2024-09-11T14:15:00Z',
    lineItems: [
      {
        id: '2',
        title: 'Selling Plans Ski Wax',
        quantity: 2,
        price: '74.995'
      }
    ]
  },
  {
    id: '3',
    orderNumber: '1003',
    shopifyId: 'gid://shopify/Order/1003',
    customerId: '3',
    customer: mockCustomers[2],
    totalPrice: '599.99',
    financialStatus: 'paid',
    createdAt: '2024-09-12T09:45:00Z',
    lineItems: [
      {
        id: '3',
        title: 'The Collection Snowboard: Oxygen',
        quantity: 1,
        price: '599.99'
      }
    ]
  },
  {
    id: '4',
    orderNumber: '1004',
    shopifyId: 'gid://shopify/Order/1004',
    customerId: '4',
    customer: mockCustomers[3],
    totalPrice: '89.99',
    financialStatus: 'refunded',
    createdAt: '2024-09-13T16:20:00Z',
    lineItems: [
      {
        id: '4',
        title: 'Gift Card',
        quantity: 1,
        price: '89.99'
      }
    ]
  },
  {
    id: '5',
    orderNumber: '1005',
    shopifyId: 'gid://shopify/Order/1005',
    customerId: '5',
    customer: mockCustomers[4],
    totalPrice: '449.99',
    financialStatus: 'paid',
    createdAt: '2024-09-14T11:10:00Z',
    lineItems: [
      {
        id: '5',
        title: 'The Hidden Snowboard',
        quantity: 1,
        price: '449.99'
      }
    ]
  },
  {
    id: '6',
    orderNumber: '1006',
    shopifyId: 'gid://shopify/Order/1006',
    customerId: '1',
    customer: mockCustomers[0],
    totalPrice: '199.99',
    financialStatus: 'paid',
    createdAt: '2024-09-15T08:30:00Z',
    lineItems: [
      {
        id: '6',
        title: 'The Multi-location Snowboard',
        quantity: 1,
        price: '199.99'
      }
    ]
  }
]

// Update customers with their orders
mockCustomers.forEach(customer => {
  customer.orders = mockOrders.filter(order => order.customerId === customer.id)
})

// Load products from JSON file in public directory
let productsData = null

const loadProductsData = async () => {
  if (productsData) return productsData
  
  try {
    const response = await fetch('/product_data.json')
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }
    productsData = await response.json()
    return productsData
  } catch (error) {
    console.error('Failed to load products data:', error)
    // Return empty structure as fallback
    return {
      success: true,
      data: {
        products: [],
        pageInfo: {
          hasNextPage: false,
          hasPreviousPage: false
        }
      }
    }
  }
}

// API Methods
export const apiService = {
  // Dashboard metrics
  async getMetrics(tenantId) {
    try {
      const customers = mockCustomers
      const orders = mockOrders
      const products = await this.getProducts(tenantId)

      const totalRevenue = orders.reduce((sum, order) => 
        sum + parseFloat(order.totalPrice || 0), 0
      )

      return {
        totalCustomers: customers.length,
        totalOrders: orders.length,
        totalRevenue: totalRevenue.toFixed(2),
        totalProducts: products.products?.length || 0,
        customers,
        orders
      }
    } catch (error) {
      console.error('Failed to fetch metrics:', error)
      // Return dummy data as fallback
      return {
        totalCustomers: 156,
        totalOrders: 423,
        totalRevenue: '12,450.50',
        totalProducts: 16,
        customers: mockCustomers,
        orders: mockOrders
      }
    }
  },

  // Get products from JSON file
  async getProducts(tenantId, params = {}) {
    try {
      const data = await loadProductsData()
      
      if (!data.success || !data.data.products) {
        return { products: [], pagination: { total: 0 } }
      }

      let products = [...data.data.products]
      
      // Apply search filter if provided
      if (params.search) {
        const searchTerm = params.search.toLowerCase()
        products = products.filter(product => 
          product.title.toLowerCase().includes(searchTerm) ||
          product.description.toLowerCase().includes(searchTerm) ||
          product.vendor.toLowerCase().includes(searchTerm) ||
          product.tags.some(tag => tag.toLowerCase().includes(searchTerm))
        )
      }

      // Apply availability filter
      if (params.availableForSale !== undefined) {
        products = products.filter(product => product.availableForSale === params.availableForSale)
      }

      // Apply product type filter
      if (params.productType) {
        products = products.filter(product => 
          product.productType.toLowerCase().includes(params.productType.toLowerCase())
        )
      }

      // Apply vendor filter
      if (params.vendor) {
        products = products.filter(product => 
          product.vendor.toLowerCase().includes(params.vendor.toLowerCase())
        )
      }

      // Pagination
      const limit = params.limit || 20
      const offset = params.offset || 0
      const total = products.length
      const paginatedProducts = products.slice(offset, offset + limit)

      return {
        products: paginatedProducts,
        pagination: {
          total,
          limit,
          offset,
          hasNextPage: offset + limit < total,
          hasPreviousPage: offset > 0
        }
      }
    } catch (error) {
      console.error('Failed to fetch products:', error)
      return { products: [], pagination: { total: 0 } }
    }
  },

  // Get orders with date filtering
  async getOrders(tenantId, params = {}) {
    try {
      let orders = [...mockOrders]

      // Apply status filter
      if (params.financialStatus) {
        orders = orders.filter(order => 
          order.financialStatus === params.financialStatus
        )
      }

      // Apply search filter
      if (params.search) {
        const searchTerm = params.search.toLowerCase()
        orders = orders.filter(order => 
          order.orderNumber.includes(searchTerm) ||
          order.customer?.firstName?.toLowerCase().includes(searchTerm) ||
          order.customer?.lastName?.toLowerCase().includes(searchTerm) ||
          order.customer?.email?.toLowerCase().includes(searchTerm)
        )
      }

      // Pagination
      const limit = params.limit || 50
      const offset = params.offset || 0
      const total = orders.length
      const paginatedOrders = orders.slice(offset, offset + limit)

      return {
        orders: paginatedOrders,
        pagination: {
          total,
          limit,
          offset,
          hasNextPage: offset + limit < total,
          hasPreviousPage: offset > 0
        }
      }
    } catch (error) {
      console.error('Failed to fetch orders:', error)
      return { orders: [], pagination: { total: 0 } }
    }
  },

  // Get customers
  async getCustomers(tenantId, params = {}) {
    try {
      let customers = [...mockCustomers]

      // Apply email search filter
      if (params.email) {
        const searchTerm = params.email.toLowerCase()
        customers = customers.filter(customer => 
          customer.email.toLowerCase().includes(searchTerm) ||
          customer.firstName?.toLowerCase().includes(searchTerm) ||
          customer.lastName?.toLowerCase().includes(searchTerm)
        )
      }

      // Pagination
      const limit = params.limit || 50
      const offset = params.offset || 0
      const total = customers.length
      const paginatedCustomers = customers.slice(offset, offset + limit)

      return {
        customers: paginatedCustomers,
        pagination: {
          total,
          limit,
          offset,
          hasNextPage: offset + limit < total,
          hasPreviousPage: offset > 0
        }
      }
    } catch (error) {
      console.error('Failed to fetch customers:', error)
      return { customers: [], pagination: { total: 0 } }
    }
  },

  // Get top customers by spend
  async getTopCustomers(tenantId, limit = 5) {
    try {
      const customers = mockCustomers
      const orders = mockOrders
      
      // Calculate customer spending
      const customerSpend = customers.map(customer => {
        const customerOrders = orders.filter(order => order.customerId === customer.id)
        const totalSpent = customerOrders.reduce((sum, order) => 
          sum + parseFloat(order.totalPrice || 0), 0
        )
        
        return {
          id: customer.id,
          name: `${customer.firstName || ''} ${customer.lastName || ''}`.trim() || customer.email,
          email: customer.email,
          totalSpent,
          orderCount: customerOrders.length
        }
      })

      // Sort by total spent and take top N
      return customerSpend
        .sort((a, b) => b.totalSpent - a.totalSpent)
        .slice(0, limit)
    } catch (error) {
      console.error('Failed to fetch top customers:', error)
      return []
    }
  },

  // Get orders by date range for charts
  async getOrdersByDateRange(tenantId, days = 30) {
    try {
      const orders = mockOrders
      // Find the latest order date
      let latestOrderDate = orders.length > 0
        ? new Date(Math.max(...orders.map(o => new Date(o.createdAt).getTime())))
        : new Date()
      // Set start date based on latest order
      const startDate = new Date(latestOrderDate.getTime() - (days * 24 * 60 * 60 * 1000) + (24 * 60 * 60 * 1000))

      // Create array of all dates in range
      const dateArray = []
      for (let i = 0; i < days; i++) {
        const d = new Date(startDate.getTime() + i * 24 * 60 * 60 * 1000)
        dateArray.push(d.toISOString().split('T')[0])
      }

      // Group orders by date
      const ordersByDate = {}
      orders.forEach(order => {
        const date = new Date(order.createdAt).toISOString().split('T')[0]
        if (!ordersByDate[date]) {
          ordersByDate[date] = { date, orders: 0, revenue: 0 }
        }
        ordersByDate[date].orders += 1
        ordersByDate[date].revenue += parseFloat(order.totalPrice || 0)
      })

      // Fill missing dates with zero values
      const result = dateArray.map(date => {
        return ordersByDate[date] || { date, orders: 0, revenue: 0 }
      })

      return result
    } catch (error) {
      console.error('Failed to fetch orders by date range:', error)
      return []
    }
  },

  // Get product analytics
  async getProductAnalytics(tenantId) {
    try {
      const products = await this.getProducts(tenantId)
      const orders = mockOrders

      // Calculate product performance
      const productPerformance = {}
      
      orders.forEach(order => {
        order.lineItems?.forEach(item => {
          if (!productPerformance[item.title]) {
            productPerformance[item.title] = {
              title: item.title,
              totalSold: 0,
              totalRevenue: 0
            }
          }
          productPerformance[item.title].totalSold += item.quantity || 1
          productPerformance[item.title].totalRevenue += parseFloat(item.price || 0) * (item.quantity || 1)
        })
      })

      return {
        totalProducts: products.products?.length || 0,
        availableProducts: products.products?.filter(p => p.availableForSale)?.length || 0,
        outOfStockProducts: products.products?.filter(p => !p.availableForSale)?.length || 0,
        topSellingProducts: Object.values(productPerformance)
          .sort((a, b) => b.totalSold - a.totalSold)
          .slice(0, 5)
      }
    } catch (error) {
      console.error('Failed to fetch product analytics:', error)
      return {
        totalProducts: 0,
        availableProducts: 0,
        outOfStockProducts: 0,
        topSellingProducts: []
      }
    }
  }
}

export default api