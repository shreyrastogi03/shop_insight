// src/pages/Dashboard.jsx
import React, { useState, useEffect } from 'react'
import { useTenant } from '../contexts/TenantContext'
import { apiService } from '../services/api'
import MetricsCard from '../components/MetricsCard'
import ChartCard from '../components/ChartCard'
import OrdersTable from '../components/OrdersTable'
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell
} from 'recharts'
import { Users, ShoppingCart, DollarSign, TrendingUp, Package, Eye } from 'lucide-react'
import { format, subDays } from 'date-fns'

const Dashboard = () => {
  const { tenantId } = useTenant()
  const [loading, setLoading] = useState(true)
  const [metrics, setMetrics] = useState({
    totalCustomers: 0,
    totalOrders: 0,
    totalRevenue: '0.00',
    totalProducts: 0
  })
  const [recentOrders, setRecentOrders] = useState([])
  const [topCustomers, setTopCustomers] = useState([])
  const [ordersChart, setOrdersChart] = useState([])
  const [productAnalytics, setProductAnalytics] = useState({
    totalProducts: 0,
    availableProducts: 0,
    outOfStockProducts: 0,
    topSellingProducts: []
  })
  const [dateRange, setDateRange] = useState('30days')

  useEffect(() => {
    if (tenantId) {
      fetchDashboardData()
    }
  }, [tenantId, dateRange])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      
      // Fetch metrics and data
      const [metricsData, topCustomersData, ordersChartData, productAnalyticsData] = await Promise.all([
        apiService.getMetrics(tenantId),
        apiService.getTopCustomers(tenantId, 5),
        apiService.getOrdersByDateRange(tenantId, dateRange === '7days' ? 7 : 30),
        apiService.getProductAnalytics(tenantId)
      ])

      setMetrics(metricsData)
      setTopCustomers(topCustomersData)
      setOrdersChart(ordersChartData)
      setProductAnalytics(productAnalyticsData)

      // Get recent orders (last 10)
      const ordersData = await apiService.getOrders(tenantId, { limit: 10 })
      setRecentOrders(ordersData.orders || [])
      
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  // Prepare data for product availability chart
  const availabilityData = [
    { name: 'Available', value: productAnalytics.availableProducts, color: '#10B981' },
    { name: 'Out of Stock', value: productAnalytics.outOfStockProducts, color: '#F59E0B' }
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <div className="flex space-x-2">
          <button
            onClick={() => setDateRange('7days')}
            className={`px-3 py-2 text-sm rounded-md ${
              dateRange === '7days'
                ? 'bg-primary-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            7 days
          </button>
          <button
            onClick={() => setDateRange('30days')}
            className={`px-3 py-2 text-sm rounded-md ${
              dateRange === '30days'
                ? 'bg-primary-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            30 days
          </button>
        </div>
      </div>

      {/* Main Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        <MetricsCard
          title="Total Products"
          value={metrics.totalProducts?.toLocaleString() || '0'}
          icon={Package}
          loading={loading}
          change="+12%"
          changeType="increase"
        />
        <MetricsCard
          title="Total Customers"
          value={metrics.totalCustomers?.toLocaleString() || '0'}
          icon={Users}
          loading={loading}
          change="+8%"
          changeType="increase"
        />
        <MetricsCard
          title="Total Orders"
          value={metrics.totalOrders?.toLocaleString() || '0'}
          icon={ShoppingCart}
          loading={loading}
          change="+15%"
          changeType="increase"
        />
        <MetricsCard
          title="Total Revenue"
          value={`₹${parseFloat(metrics.totalRevenue || 0).toLocaleString()}`}
          icon={DollarSign}
          loading={loading}
          change="+22%"
          changeType="increase"
        />
        <MetricsCard
          title="Average Order"
          value={`₹${metrics.totalOrders > 0 
            ? (parseFloat(metrics.totalRevenue || 0) / metrics.totalOrders).toFixed(2)
            : '0.00'
          }`}
          icon={TrendingUp}
          loading={loading}
          change="+5%"
          changeType="increase"
        />
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Orders Over Time */}
        <ChartCard title={`Orders Over Time (Last ${dateRange === '7days' ? '7' : '30'} Days)`} loading={loading}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={ordersChart}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="date" 
                tickFormatter={(value) => format(new Date(value), 'MMM dd')}
              />
              <YAxis />
              <Tooltip 
                labelFormatter={(value) => format(new Date(value), 'MMM dd, yyyy')}
                formatter={(value, name) => [value, name === 'orders' ? 'Orders' : 'Revenue']}
              />
              <Line 
                type="monotone" 
                dataKey="orders" 
                stroke="#0ea5e9" 
                strokeWidth={2}
                dot={{ r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Product Availability */}
        <ChartCard title="Product Availability" loading={loading}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={availabilityData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, value }) => `${name}: ${value}`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {availabilityData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Customers */}
        <ChartCard title="Top Customers by Spend" loading={loading}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={topCustomers} layout="horizontal">
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" />
              <YAxis 
                dataKey="name" 
                type="category" 
                width={100}
                tick={{ fontSize: 12 }}
              />
              <Tooltip 
                formatter={(value) => [`₹${value.toFixed(2)}`, 'Total Spent']}
              />
              <Bar dataKey="totalSpent" fill="#0ea5e9" />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Top Selling Products */}
        <ChartCard title="Top Selling Products" loading={loading}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={productAnalytics.topSellingProducts}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="title" 
                angle={-45}
                textAnchor="end"
                height={100}
                tick={{ fontSize: 10 }}
              />
              <YAxis />
              <Tooltip 
                formatter={(value, name) => [
                  name === 'totalSold' ? `${value} sold` : `₹${value.toFixed(2)}`,
                  name === 'totalSold' ? 'Quantity' : 'Revenue'
                ]}
              />
              <Bar dataKey="totalSold" fill="#10B981" />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Product Insights Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Package className="h-8 w-8 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Available Products</p>
              <p className="text-2xl font-semibold text-gray-900">
                {productAnalytics.availableProducts}
              </p>
              <p className="text-sm text-gray-500">
                {((productAnalytics.availableProducts / productAnalytics.totalProducts) * 100).toFixed(1)}% of total
              </p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Eye className="h-8 w-8 text-yellow-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Out of Stock</p>
              <p className="text-2xl font-semibold text-gray-900">
                {productAnalytics.outOfStockProducts}
              </p>
              <p className="text-sm text-gray-500">
                {((productAnalytics.outOfStockProducts / productAnalytics.totalProducts) * 100).toFixed(1)}% of total
              </p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <TrendingUp className="h-8 w-8 text-primary-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Best Seller</p>
              <p className="text-lg font-semibold text-gray-900">
                {productAnalytics.topSellingProducts[0]?.title?.substring(0, 20) || 'No sales yet'}
                {productAnalytics.topSellingProducts[0]?.title?.length > 20 ? '...' : ''}
              </p>
              <p className="text-sm text-gray-500">
                {productAnalytics.topSellingProducts[0]?.totalSold || 0} units sold
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Orders Table */}
      <OrdersTable orders={recentOrders} loading={loading} />
    </div>
  )
}

export default Dashboard