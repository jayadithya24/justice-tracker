import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import axios from 'axios';
import { 
  FiAlertCircle, 
  FiCheckCircle, 
  FiClock, 
  FiUsers,
  FiTrendingUp,
  FiFileText,
  FiDollarSign,
  FiCalendar
} from 'react-icons/fi';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalComplaints: 0,
    pendingComplaints: 0,
    resolvedComplaints: 0,
    activeCases: 0,
    totalBudget: 0,
    budgetUtilized: 0
  });
  const [recentComplaints, setRecentComplaints] = useState([]);
  const [chartData, setChartData] = useState([]);
  const [categoryDistribution, setCategoryDistribution] = useState([]);
  const [loading, setLoading] = useState(true);

  const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'];

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const token = localStorage.getItem('token');
      const config = { headers: { Authorization: `Bearer ${token}` } };
      
      const [statsRes, complaintsRes, chartRes, categoryRes] = await Promise.all([
        axios.get('http://localhost:5000/api/analytics/stats', config),
        axios.get('http://localhost:5000/api/complaints/recent', config),
        axios.get('http://localhost:5000/api/analytics/complaints-by-category', config),
        axios.get('http://localhost:5000/api/analytics/category-distribution', config)
      ]);
      
      setStats(statsRes.data);
      setRecentComplaints(complaintsRes.data);
      setChartData(chartRes.data);
      setCategoryDistribution(categoryRes.data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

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

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        {/* Welcome Banner */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-800 rounded-lg shadow-lg p-6 mb-6 text-white">
          <h1 className="text-3xl font-bold">Welcome back, {user?.name}!</h1>
          <p className="mt-2 text-blue-100">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
          <p className="mt-1 text-blue-200">Here's what's happening with your governance system today.</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 mb-6">
          <div className="bg-white overflow-hidden shadow rounded-lg hover:shadow-lg transition-shadow duration-300">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0 bg-blue-100 rounded-md p-3">
                  <FiAlertCircle className="h-6 w-6 text-blue-600" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Total Complaints</dt>
                    <dd className="text-lg font-medium text-gray-900">{stats.totalComplaints}</dd>
                  </dl>
                </div>
              </div>
              <div className="mt-4">
                <Link to="/complaints" className="text-sm text-blue-600 hover:text-blue-900">View all →</Link>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg hover:shadow-lg transition-shadow duration-300">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0 bg-yellow-100 rounded-md p-3">
                  <FiClock className="h-6 w-6 text-yellow-600" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Pending Complaints</dt>
                    <dd className="text-lg font-medium text-gray-900">{stats.pendingComplaints}</dd>
                  </dl>
                </div>
              </div>
              <div className="mt-4">
                <span className="text-sm text-yellow-600">{((stats.pendingComplaints / stats.totalComplaints) * 100).toFixed(1)}% of total</span>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg hover:shadow-lg transition-shadow duration-300">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0 bg-green-100 rounded-md p-3">
                  <FiCheckCircle className="h-6 w-6 text-green-600" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Resolved Complaints</dt>
                    <dd className="text-lg font-medium text-gray-900">{stats.resolvedComplaints}</dd>
                  </dl>
                </div>
              </div>
              <div className="mt-4">
                <span className="text-sm text-green-600">Resolution rate: {((stats.resolvedComplaints / stats.totalComplaints) * 100).toFixed(1)}%</span>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg hover:shadow-lg transition-shadow duration-300">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0 bg-purple-100 rounded-md p-3">
                  <FiUsers className="h-6 w-6 text-purple-600" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Active Cases</dt>
                    <dd className="text-lg font-medium text-gray-900">{stats.activeCases}</dd>
                  </dl>
                </div>
              </div>
              <div className="mt-4">
                <Link to="/cases" className="text-sm text-purple-600 hover:text-purple-900">View cases →</Link>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Bar Chart */}
          <div className="bg-white shadow rounded-lg p-6">
            <h2 className="text-lg font-medium text-gray-900 mb-4">Complaints by Category</h2>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="category" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="count" fill="#3B82F6" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Pie Chart */}
          <div className="bg-white shadow rounded-lg p-6">
            <h2 className="text-lg font-medium text-gray-900 mb-4">Complaint Distribution</h2>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryDistribution}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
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
            </div>
          </div>

          {/* Recent Complaints */}
          <div className="bg-white shadow rounded-lg p-6 lg:col-span-2">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-medium text-gray-900">Recent Complaints</h2>
              <Link to="/complaints" className="text-sm text-blue-600 hover:text-blue-900">View all</Link>
            </div>
            <div className="flow-root">
              <ul className="-my-5 divide-y divide-gray-200">
                {recentComplaints.map((complaint) => (
                  <li key={complaint._id} className="py-4">
                    <div className="flex items-center space-x-4">
                      <div className="flex-shrink-0">
                        <FiFileText className="h-5 w-5 text-gray-400" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">{complaint.title}</p>
                        <p className="text-sm text-gray-500">{complaint.complaintId}</p>
                      </div>
                      <div>
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          complaint.status === 'Resolved' ? 'bg-green-100 text-green-800' :
                          complaint.status === 'In Progress' ? 'bg-blue-100 text-blue-800' :
                          'bg-yellow-100 text-yellow-800'
                        }`}>
                          {complaint.status}
                        </span>
                      </div>
                      <div className="text-sm text-gray-500">
                        {new Date(complaint.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <button className="bg-white p-4 rounded-lg shadow hover:shadow-md transition-shadow duration-300 text-left">
            <FiFileText className="h-6 w-6 text-blue-600 mb-2" />
            <h3 className="font-medium text-gray-900">File New Complaint</h3>
            <p className="text-sm text-gray-500">Submit a new grievance</p>
          </button>
          <button className="bg-white p-4 rounded-lg shadow hover:shadow-md transition-shadow duration-300 text-left">
            <FiTrendingUp className="h-6 w-6 text-green-600 mb-2" />
            <h3 className="font-medium text-gray-900">Track Case</h3>
            <p className="text-sm text-gray-500">Check case status</p>
          </button>
          <button className="bg-white p-4 rounded-lg shadow hover:shadow-md transition-shadow duration-300 text-left">
            <FiDollarSign className="h-6 w-6 text-yellow-600 mb-2" />
            <h3 className="font-medium text-gray-900">Budget Overview</h3>
            <p className="text-sm text-gray-500">View department budgets</p>
          </button>
          <button className="bg-white p-4 rounded-lg shadow hover:shadow-md transition-shadow duration-300 text-left">
            <FiCalendar className="h-6 w-6 text-purple-600 mb-2" />
            <h3 className="font-medium text-gray-900">Schedule Hearing</h3>
            <p className="text-sm text-gray-500">Set court dates</p>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;