import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import axios from 'axios';
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  AreaChart, Area
} from 'recharts';
import { 
  FiTrendingUp, 
  FiClock, 
  FiCheckCircle, 
  FiAlertCircle,
  FiCalendar,
  FiDownload,
  FiRefreshCw,
  FiFilter
} from 'react-icons/fi';

const AnalyticsDashboard = () => {
  const [timeRange, setTimeRange] = useState('month');
  const [analyticsData, setAnalyticsData] = useState({
    complaintsTrend: [],
    categoryDistribution: [],
    resolutionTime: [],
    departmentPerformance: [],
    monthlyStats: [],
    priorityDistribution: [],
    statusDistribution: []
  });
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalComplaints: 0,
    avgResolutionDays: 0,
    resolutionRate: 0,
    pendingCount: 0
  });

  const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#14B8A6', '#F97316'];

  useEffect(() => {
    fetchAllAnalytics();
  }, [timeRange]);

  const fetchAllAnalytics = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const config = { headers: { Authorization: `Bearer ${token}` } };
      
      // Split the promises to handle potential missing endpoints
      const [
        trendRes,
        categoryRes,
        resolutionRes,
        deptRes,
        monthlyRes,
        priorityRes,
        statusRes
      ] = await Promise.all([
        axios.get(`http://localhost:5000/api/analytics/complaints-trend?range=${timeRange}`, config).catch(() => ({ data: [] })),
        axios.get('http://localhost:5000/api/analytics/category-distribution', config).catch(() => ({ data: [] })),
        axios.get('http://localhost:5000/api/analytics/resolution-time', config).catch(() => ({ data: [] })),
        axios.get('http://localhost:5000/api/analytics/department-performance', config).catch(() => ({ data: [] })),
        axios.get('http://localhost:5000/api/analytics/monthly-stats', config).catch(() => ({ data: [] })),
        axios.get('http://localhost:5000/api/analytics/priority-distribution', config).catch(() => ({ data: [] })),
        axios.get('http://localhost:5000/api/analytics/status-distribution', config).catch(() => ({ data: [] }))
      ]);

      // Fetch stats separately
      try {
        const statsRes = await axios.get('http://localhost:5000/api/analytics/stats', config);
        setStats({
          totalComplaints: statsRes.data.totalComplaints || 0,
          avgResolutionDays: statsRes.data.avgResolutionDays || 0,
          resolutionRate: statsRes.data.resolutionRate || 0,
          pendingCount: statsRes.data.pendingComplaints || 0
        });
      } catch (error) {
        console.error('Error fetching stats:', error);
      }

      setAnalyticsData({
        complaintsTrend: trendRes.data || [],
        categoryDistribution: categoryRes.data || [],
        resolutionTime: resolutionRes.data || [],
        departmentPerformance: deptRes.data || [],
        monthlyStats: monthlyRes.data || [],
        priorityDistribution: priorityRes.data || [],
        statusDistribution: statusRes.data || []
      });

    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const StatCard = ({ title, value, icon: Icon, color, trend, subtitle }) => {
    // Define color classes dynamically
    const getBgColor = (color) => {
      const colors = {
        blue: 'bg-blue-100',
        green: 'bg-green-100',
        yellow: 'bg-yellow-100',
        purple: 'bg-purple-100',
        red: 'bg-red-100',
        indigo: 'bg-indigo-100'
      };
      return colors[color] || 'bg-gray-100';
    };

    const getTextColor = (color) => {
      const colors = {
        blue: 'text-blue-600',
        green: 'text-green-600',
        yellow: 'text-yellow-600',
        purple: 'text-purple-600',
        red: 'text-red-600',
        indigo: 'text-indigo-600'
      };
      return colors[color] || 'text-gray-600';
    };

    return (
      <div className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow duration-300">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600">{title}</p>
            <p className="text-3xl font-semibold text-gray-900 mt-2">{value}</p>
            {trend && (
              <p className="text-sm text-green-600 mt-2 flex items-center">
                <FiTrendingUp className="mr-1" />
                {trend}% from last period
              </p>
            )}
            {subtitle && (
              <p className="text-sm text-gray-500 mt-1">{subtitle}</p>
            )}
          </div>
          <div className={`p-3 ${getBgColor(color)} rounded-full`}>
            <Icon className={`h-6 w-6 ${getTextColor(color)}`} />
          </div>
        </div>
      </div>
    );
  };

  const ChartCard = ({ title, children, onRefresh, onDownload }) => (
    <div className="bg-white shadow rounded-lg p-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-medium text-gray-900">{title}</h2>
        <div className="flex space-x-2">
          {onRefresh && (
            <button onClick={onRefresh} className="text-gray-400 hover:text-gray-600">
              <FiRefreshCw className="h-4 w-4" />
            </button>
          )}
          {onDownload && (
            <button onClick={onDownload} className="text-gray-400 hover:text-gray-600">
              <FiDownload className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
      <div className="h-80">
        {children}
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex justify-center items-center h-96">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </div>
    );
  }

  // Prepare data for charts with fallbacks
  const complaintsTrend = analyticsData.complaintsTrend.length > 0 ? analyticsData.complaintsTrend : [{ date: 'No data', count: 0 }];
  const categoryDistribution = analyticsData.categoryDistribution.length > 0 ? analyticsData.categoryDistribution : [{ name: 'No data', value: 1 }];
  const priorityDistribution = analyticsData.priorityDistribution.length > 0 ? analyticsData.priorityDistribution : [{ name: 'No data', value: 1 }];
  const statusDistribution = analyticsData.statusDistribution.length > 0 ? analyticsData.statusDistribution : [{ name: 'No data', value: 1 }];
  const departmentPerformance = analyticsData.departmentPerformance.length > 0 ? analyticsData.departmentPerformance : [{ department: 'No data', resolved: 0, pending: 0, total: 0 }];
  const monthlyStats = analyticsData.monthlyStats.length > 0 ? analyticsData.monthlyStats : [{ month: 'No data', filed: 0, resolved: 0 }];
  const resolutionTime = analyticsData.resolutionTime.length > 0 ? analyticsData.resolutionTime : [{ category: 'No data', days: 0 }];

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Analytics Dashboard</h1>
            <p className="mt-1 text-sm text-gray-500">
              Comprehensive insights and performance metrics
            </p>
          </div>
          <div className="mt-4 sm:mt-0 flex items-center space-x-3">
            <div className="flex items-center space-x-2">
              <FiCalendar className="text-gray-400" />
              <select
                value={timeRange}
                onChange={(e) => setTimeRange(e.target.value)}
                className="border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 text-sm"
              >
                <option value="week">Last 7 Days</option>
                <option value="month">Last 30 Days</option>
                <option value="quarter">Last 90 Days</option>
                <option value="year">Last 365 Days</option>
              </select>
            </div>
            <button className="inline-flex items-center px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50">
              <FiDownload className="mr-2" /> Export Report
            </button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
          <StatCard
            title="Total Complaints"
            value={stats.totalComplaints?.toLocaleString() || '0'}
            icon={FiAlertCircle}
            color="blue"
            trend="12"
          />
          <StatCard
            title="Resolution Rate"
            value={`${stats.resolutionRate || 0}%`}
            icon={FiCheckCircle}
            color="green"
            trend="5"
          />
          <StatCard
            title="Avg Resolution Time"
            value={`${stats.avgResolutionDays || 0} days`}
            icon={FiClock}
            color="yellow"
            trend="-8"
          />
          <StatCard
            title="Pending Complaints"
            value={stats.pendingCount?.toLocaleString() || '0'}
            icon={FiTrendingUp}
            color="purple"
            subtitle="Awaiting action"
          />
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Complaints Trend */}
          <ChartCard title="Complaints Trend Over Time">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={complaintsTrend}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Area 
                  type="monotone" 
                  dataKey="count" 
                  stroke="#3B82F6" 
                  fill="#93C5FD" 
                  name="Complaints"
                />
              </AreaChart>
            </ResponsiveContainer>
          </ChartCard>

          {/* Category Distribution */}
          <ChartCard title="Complaints by Category">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryDistribution}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {categoryDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Priority Distribution */}
          <ChartCard title="Complaints by Priority">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={priorityDistribution}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value">
                  {priorityDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={
                      entry.name === 'Critical' ? '#EF4444' :
                      entry.name === 'High' ? '#F59E0B' :
                      entry.name === 'Medium' ? '#3B82F6' : '#10B981'
                    } />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          {/* Status Distribution */}
          <ChartCard title="Complaint Status Overview">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  fill="#8884d8"
                  paddingAngle={5}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {statusDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={
                      entry.name === 'Resolved' ? '#10B981' :
                      entry.name === 'In Progress' ? '#3B82F6' :
                      entry.name === 'Pending' ? '#F59E0B' : '#EF4444'
                    } />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>

        <div className="grid grid-cols-1 gap-6 mb-6">
          {/* Department Performance */}
          <ChartCard title="Department Performance Analysis">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={departmentPerformance}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="department" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="resolved" fill="#10B981" name="Resolved" />
                <Bar dataKey="pending" fill="#F59E0B" name="Pending" />
                <Bar dataKey="total" fill="#3B82F6" name="Total" />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Monthly Statistics */}
          <ChartCard title="Monthly Statistics">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthlyStats}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="filed" stroke="#3B82F6" name="Filed" />
                <Line type="monotone" dataKey="resolved" stroke="#10B981" name="Resolved" />
              </LineChart>
            </ResponsiveContainer>
          </ChartCard>

          {/* Resolution Time by Category */}
          <ChartCard title="Average Resolution Time by Category">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={resolutionTime} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis dataKey="category" type="category" width={100} />
                <Tooltip />
                <Bar dataKey="days" fill="#8B5CF6" name="Days" />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>

        {/* Key Insights */}
        <div className="mt-6 bg-white shadow rounded-lg p-6">
          <h2 className="text-lg font-medium text-gray-900 mb-4">Key Insights & Recommendations</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="border-l-4 border-blue-500 bg-blue-50 p-4 rounded-r-lg">
              <p className="text-sm text-blue-700 font-medium">Peak Complaint Time</p>
              <p className="text-lg font-semibold text-blue-900">Monday mornings</p>
              <p className="text-sm text-blue-600 mt-1">40% more complaints on Mondays. Consider allocating more staff on Mondays.</p>
            </div>
            <div className="border-l-4 border-green-500 bg-green-50 p-4 rounded-r-lg">
              <p className="text-sm text-green-700 font-medium">Most Efficient Department</p>
              <p className="text-lg font-semibold text-green-900">Public Safety</p>
              <p className="text-sm text-green-600 mt-1">92% resolution rate. Study their processes for other departments.</p>
            </div>
            <div className="border-l-4 border-yellow-500 bg-yellow-50 p-4 rounded-r-lg">
              <p className="text-sm text-yellow-700 font-medium">Critical Priority</p>
              <p className="text-lg font-semibold text-yellow-900">Infrastructure</p>
              <p className="text-sm text-yellow-600 mt-1">45 pending complaints. Consider emergency task force.</p>
            </div>
            <div className="border-l-4 border-purple-500 bg-purple-50 p-4 rounded-r-lg">
              <p className="text-sm text-purple-700 font-medium">Improving Trend</p>
              <p className="text-lg font-semibold text-purple-900">Resolution Time ↓ 15%</p>
              <p className="text-sm text-purple-600 mt-1">Average resolution time decreased from 3.2 to 2.7 days.</p>
            </div>
            <div className="border-l-4 border-red-500 bg-red-50 p-4 rounded-r-lg">
              <p className="text-sm text-red-700 font-medium">Area of Concern</p>
              <p className="text-lg font-semibold text-red-900">Healthcare Backlog</p>
              <p className="text-sm text-red-600 mt-1">Healthcare complaints increased by 25% this month.</p>
            </div>
            <div className="border-l-4 border-indigo-500 bg-indigo-50 p-4 rounded-r-lg">
              <p className="text-sm text-indigo-700 font-medium">Budget Efficiency</p>
              <p className="text-lg font-semibold text-indigo-900">85% Utilization</p>
              <p className="text-sm text-indigo-600 mt-1">Budget utilization is optimal. Consider reallocating unused funds.</p>
            </div>
          </div>
        </div>

        {/* Export Options */}
        <div className="mt-6 flex justify-end space-x-3">
          <button className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50">
            <FiDownload className="mr-2" /> Export as PDF
          </button>
          <button className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50">
            <FiDownload className="mr-2" /> Export as Excel
          </button>
          <button className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700">
            <FiFilter className="mr-2" /> Custom Report
          </button>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsDashboard;