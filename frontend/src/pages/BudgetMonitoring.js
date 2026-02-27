import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import axios from 'axios';
import { 
  FiDollarSign, 
  FiPlus, 
  FiSearch, 
  FiFilter,
  FiDownload,
  FiTrendingUp,
  FiTrendingDown,
  FiPieChart,
  FiCalendar,
  FiCheckCircle,
  FiAlertCircle
} from 'react-icons/fi';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import toast from 'react-hot-toast';

const BudgetMonitoring = () => {
  const [budgets, setBudgets] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [showTransactionForm, setShowTransactionForm] = useState(false);
  const [selectedBudget, setSelectedBudget] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterYear, setFilterYear] = useState('all');
  const [filterDepartment, setFilterDepartment] = useState('all');
  const [formData, setFormData] = useState({
    fiscalYear: new Date().getFullYear().toString(),
    department: '',
    allocated: '',
    items: []
  });
  const [transactionData, setTransactionData] = useState({
    amount: '',
    description: '',
    vendor: '',
    category: '',
    paymentMethod: 'Bank Transfer'
  });

  const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'];

  useEffect(() => {
    fetchBudgets();
  }, []);

  const fetchBudgets = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/budget', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setBudgets(response.data);
    } catch (error) {
      toast.error('Error fetching budgets');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      await axios.post('http://localhost:5000/api/budget', {
        ...formData,
        allocated: parseFloat(formData.allocated)
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Budget created successfully');
      setShowForm(false);
      resetForm();
      fetchBudgets();
    } catch (error) {
      toast.error('Error creating budget');
    }
  };

  const handleTransactionSubmit = async (e) => {
    e.preventDefault();
    if (!selectedBudget) return;

    try {
      const token = localStorage.getItem('token');
      await axios.post(`http://localhost:5000/api/budget/${selectedBudget._id}/transactions`, {
        ...transactionData,
        amount: parseFloat(transactionData.amount)
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Transaction added successfully');
      setShowTransactionForm(false);
      resetTransactionForm();
      fetchBudgets();
    } catch (error) {
      toast.error('Error adding transaction');
    }
  };

  const resetForm = () => {
    setFormData({
      fiscalYear: new Date().getFullYear().toString(),
      department: '',
      allocated: '',
      items: []
    });
  };

  const resetTransactionForm = () => {
    setTransactionData({
      amount: '',
      description: '',
      vendor: '',
      category: '',
      paymentMethod: 'Bank Transfer'
    });
  };

  const calculateTotalBudget = () => {
    return budgets.reduce((sum, budget) => sum + (budget.allocated || 0), 0);
  };

  const calculateTotalSpent = () => {
    return budgets.reduce((sum, budget) => sum + (budget.spent || 0), 0);
  };

  const calculateUtilizationRate = () => {
    const total = calculateTotalBudget();
    const spent = calculateTotalSpent();
    return total > 0 ? ((spent / total) * 100).toFixed(1) : 0;
  };

  const filteredBudgets = budgets.filter(budget => {
    const matchesSearch = 
      budget.department?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      budget.fiscalYear?.includes(searchTerm);
    
    const matchesYear = filterYear === 'all' || budget.fiscalYear === filterYear;
    const matchesDept = filterDepartment === 'all' || budget.department === filterDepartment;
    
    return matchesSearch && matchesYear && matchesDept;
  });

  const getBudgetStatus = (budget) => {
    const utilization = (budget.spent / budget.allocated) * 100;
    if (utilization >= 90) return { color: 'text-red-600', bg: 'bg-red-100', text: 'Critical' };
    if (utilization >= 70) return { color: 'text-yellow-600', bg: 'bg-yellow-100', text: 'Warning' };
    return { color: 'text-green-600', bg: 'bg-green-100', text: 'Healthy' };
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Budget Monitoring</h1>
            <p className="mt-1 text-sm text-gray-500">Track and manage departmental budgets</p>
          </div>
          <button
            onClick={() => setShowForm(true)}
            className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            <FiPlus className="mr-2" /> Create Budget
          </button>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 mb-6">
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0 bg-blue-100 rounded-md p-3">
                  <FiDollarSign className="h-6 w-6 text-blue-600" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Total Budget</dt>
                    <dd className="text-lg font-medium text-gray-900">
                      ₹{calculateTotalBudget().toLocaleString()}
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0 bg-green-100 rounded-md p-3">
                  <FiTrendingDown className="h-6 w-6 text-green-600" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Total Spent</dt>
                    <dd className="text-lg font-medium text-gray-900">
                      ₹{calculateTotalSpent().toLocaleString()}
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0 bg-purple-100 rounded-md p-3">
                  <FiTrendingUp className="h-6 w-6 text-purple-600" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Remaining</dt>
                    <dd className="text-lg font-medium text-gray-900">
                      ₹{(calculateTotalBudget() - calculateTotalSpent()).toLocaleString()}
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0 bg-yellow-100 rounded-md p-3">
                  <FiPieChart className="h-6 w-6 text-yellow-600" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Utilization Rate</dt>
                    <dd className="text-lg font-medium text-gray-900">
                      {calculateUtilizationRate()}%
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Search and Filter Bar */}
        <div className="bg-white shadow rounded-lg p-4 mb-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="relative">
              <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search budgets..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 w-full border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div className="flex items-center space-x-2">
              <FiFilter className="text-gray-400" />
              <select
                value={filterYear}
                onChange={(e) => setFilterYear(e.target.value)}
                className="w-full border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="all">All Years</option>
                <option value="2024">2024</option>
                <option value="2023">2023</option>
                <option value="2022">2022</option>
              </select>
            </div>
            <div>
              <select
                value={filterDepartment}
                onChange={(e) => setFilterDepartment(e.target.value)}
                className="w-full border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="all">All Departments</option>
                <option value="Infrastructure">Infrastructure</option>
                <option value="Healthcare">Healthcare</option>
                <option value="Education">Education</option>
                <option value="Public Safety">Public Safety</option>
                <option value="Environment">Environment</option>
              </select>
            </div>
            <button className="inline-flex items-center justify-center px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50">
              <FiDownload className="mr-2" /> Export Report
            </button>
          </div>
        </div>

        {/* Budgets List */}
        <div className="bg-white shadow overflow-hidden sm:rounded-md">
          {filteredBudgets.length === 0 ? (
            <div className="text-center py-12">
              <FiDollarSign className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No budgets found</h3>
              <p className="mt-1 text-sm text-gray-500">Get started by creating a new budget.</p>
            </div>
          ) : (
            <ul className="divide-y divide-gray-200">
              {filteredBudgets.map((budget) => {
                const status = getBudgetStatus(budget);
                return (
                  <li key={budget._id} className="px-6 py-4 hover:bg-gray-50">
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-3 mb-2">
                          <h3 className="text-lg font-medium text-gray-900">{budget.department}</h3>
                          <span className="text-sm text-gray-500">FY {budget.fiscalYear}</span>
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${status.bg} ${status.color}`}>
                            {status.text}
                          </span>
                        </div>
                        
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-2">
                          <div>
                            <p className="text-sm text-gray-500">Allocated</p>
                            <p className="text-lg font-semibold text-gray-900">₹{budget.allocated?.toLocaleString()}</p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-500">Spent</p>
                            <p className="text-lg font-semibold text-gray-900">₹{budget.spent?.toLocaleString()}</p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-500">Remaining</p>
                            <p className={`text-lg font-semibold ${budget.remaining < 0 ? 'text-red-600' : 'text-green-600'}`}>
                              ₹{budget.remaining?.toLocaleString()}
                            </p>
                          </div>
                        </div>

                        {/* Progress Bar */}
                        <div className="mt-3">
                          <div className="flex justify-between text-sm mb-1">
                            <span className="text-gray-500">Utilization</span>
                            <span className="text-gray-900 font-medium">
                              {((budget.spent / budget.allocated) * 100).toFixed(1)}%
                            </span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div 
                              className={`h-2 rounded-full ${
                                (budget.spent / budget.allocated) >= 0.9 ? 'bg-red-600' :
                                (budget.spent / budget.allocated) >= 0.7 ? 'bg-yellow-500' : 'bg-green-500'
                              }`}
                              style={{ width: `${(budget.spent / budget.allocated) * 100}%` }}
                            ></div>
                          </div>
                        </div>

                        {/* Recent Transactions */}
                        {budget.transactions && budget.transactions.length > 0 && (
                          <div className="mt-3">
                            <p className="text-sm font-medium text-gray-700 mb-1">Recent Transactions:</p>
                            <div className="space-y-1">
                              {budget.transactions.slice(0, 3).map((transaction, idx) => (
                                <div key={idx} className="flex items-center justify-between text-sm">
                                  <span className="text-gray-600">{transaction.description}</span>
                                  <span className="text-gray-900 font-medium">₹{transaction.amount?.toLocaleString()}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                      
                      <div className="mt-4 lg:mt-0 lg:ml-4 flex space-x-2">
                        <button
                          onClick={() => {
                            setSelectedBudget(budget);
                            setShowTransactionForm(true);
                          }}
                          className="inline-flex items-center px-3 py-2 border border-transparent shadow-sm text-sm leading-4 font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                        >
                          <FiPlus className="mr-1" /> Add Transaction
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Budget Form Modal */}
        {showForm && (
          <div className="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 max-w-md w-full">
              <h2 className="text-2xl font-bold mb-4">Create New Budget</h2>
              <form onSubmit={handleSubmit}>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Fiscal Year</label>
                    <select
                      required
                      value={formData.fiscalYear}
                      onChange={(e) => setFormData({...formData, fiscalYear: e.target.value})}
                      className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="2024">2024</option>
                      <option value="2023">2023</option>
                      <option value="2022">2022</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">Department</label>
                    <select
                      required
                      value={formData.department}
                      onChange={(e) => setFormData({...formData, department: e.target.value})}
                      className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="">Select Department</option>
                      <option value="Infrastructure">Infrastructure</option>
                      <option value="Healthcare">Healthcare</option>
                      <option value="Education">Education</option>
                      <option value="Public Safety">Public Safety</option>
                      <option value="Environment">Environment</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">Allocated Amount (₹)</label>
                    <input
                      type="number"
                      required
                      min="0"
                      step="1000"
                      value={formData.allocated}
                      onChange={(e) => setFormData({...formData, allocated: e.target.value})}
                      className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                </div>

                <div className="mt-6 flex justify-end space-x-3">
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
                  >
                    Create Budget
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Transaction Form Modal */}
        {showTransactionForm && selectedBudget && (
          <div className="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 max-w-md w-full">
              <h2 className="text-2xl font-bold mb-4">Add Transaction</h2>
              <p className="text-sm text-gray-500 mb-4">
                Department: {selectedBudget.department} | Remaining: ₹{selectedBudget.remaining?.toLocaleString()}
              </p>
              <form onSubmit={handleTransactionSubmit}>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Amount (₹)</label>
                    <input
                      type="number"
                      required
                      min="0"
                      step="100"
                      max={selectedBudget.remaining}
                      value={transactionData.amount}
                      onChange={(e) => setTransactionData({...transactionData, amount: e.target.value})}
                      className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">Description</label>
                    <input
                      type="text"
                      required
                      value={transactionData.description}
                      onChange={(e) => setTransactionData({...transactionData, description: e.target.value})}
                      className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">Vendor</label>
                    <input
                      type="text"
                      value={transactionData.vendor}
                      onChange={(e) => setTransactionData({...transactionData, vendor: e.target.value})}
                      className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">Category</label>
                    <select
                      value={transactionData.category}
                      onChange={(e) => setTransactionData({...transactionData, category: e.target.value})}
                      className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="">Select Category</option>
                      <option value="Salaries">Salaries</option>
                      <option value="Equipment">Equipment</option>
                      <option value="Maintenance">Maintenance</option>
                      <option value="Supplies">Supplies</option>
                      <option value="Services">Services</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">Payment Method</label>
                    <select
                      value={transactionData.paymentMethod}
                      onChange={(e) => setTransactionData({...transactionData, paymentMethod: e.target.value})}
                      className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option>Bank Transfer</option>
                      <option>Cash</option>
                      <option>Check</option>
                      <option>Card</option>
                    </select>
                  </div>
                </div>

                <div className="mt-6 flex justify-end space-x-3">
                  <button
                    type="button"
                    onClick={() => setShowTransactionForm(false)}
                    className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
                  >
                    Add Transaction
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default BudgetMonitoring;