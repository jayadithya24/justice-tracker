import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import axios from 'axios';
import { 
  FiPlus, 
  FiSearch, 
  FiFilter, 
  FiDownload,
  FiCalendar,
  FiUsers,
  FiFileText,
  FiClock,
  FiCheckCircle,
  FiXCircle,
  FiEye
} from 'react-icons/fi';
import toast from 'react-hot-toast';

const CaseTracking = () => {
  const [cases, setCases] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [selectedCase, setSelectedCase] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterType, setFilterType] = useState('all');
  const [formData, setFormData] = useState({
    caseNumber: '',
    title: '',
    description: '',
    type: 'Civil',
    status: 'Filed',
    courtName: '',
    judgeName: '',
    filingDate: new Date().toISOString().split('T')[0],
    nextHearing: '',
    parties: {
      petitioner: {
        name: '',
        contact: '',
        lawyer: { name: '', barId: '' }
      },
      respondent: {
        name: '',
        contact: '',
        lawyer: { name: '', barId: '' }
      }
    }
  });

  useEffect(() => {
    fetchCases();
  }, []);

  const fetchCases = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/cases', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setCases(response.data);
    } catch (error) {
      toast.error('Error fetching cases');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      await axios.post('http://localhost:5000/api/cases', formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Case filed successfully');
      setShowForm(false);
      resetForm();
      fetchCases();
    } catch (error) {
      toast.error('Error filing case');
    }
  };

  const resetForm = () => {
    setFormData({
      caseNumber: '',
      title: '',
      description: '',
      type: 'Civil',
      status: 'Filed',
      courtName: '',
      judgeName: '',
      filingDate: new Date().toISOString().split('T')[0],
      nextHearing: '',
      parties: {
        petitioner: { name: '', contact: '', lawyer: { name: '', barId: '' } },
        respondent: { name: '', contact: '', lawyer: { name: '', barId: '' } }
      }
    });
  };

  const viewCaseDetails = (caseItem) => {
    setSelectedCase(caseItem);
    setShowDetails(true);
  };

  const filteredCases = cases.filter(caseItem => {
    const matchesSearch = 
      caseItem.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      caseItem.caseNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      caseItem.parties?.petitioner?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      caseItem.parties?.respondent?.name?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = filterStatus === 'all' || caseItem.status === filterStatus;
    const matchesType = filterType === 'all' || caseItem.type === filterType;
    
    return matchesSearch && matchesStatus && matchesType;
  });

  const getStatusColor = (status) => {
    const colors = {
      'Filed': 'bg-blue-100 text-blue-800',
      'Under Investigation': 'bg-yellow-100 text-yellow-800',
      'In Court': 'bg-purple-100 text-purple-800',
      'Judgment Pending': 'bg-orange-100 text-orange-800',
      'Closed': 'bg-green-100 text-green-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const getTypeColor = (type) => {
    const colors = {
      'Civil': 'bg-indigo-100 text-indigo-800',
      'Criminal': 'bg-red-100 text-red-800',
      'Consumer': 'bg-green-100 text-green-800',
      'Family': 'bg-pink-100 text-pink-800',
      'Other': 'bg-gray-100 text-gray-800'
    };
    return colors[type] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Case Tracking</h1>
            <p className="mt-1 text-sm text-gray-500">Manage and track all legal cases</p>
          </div>
          <button
            onClick={() => setShowForm(true)}
            className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            <FiPlus className="mr-2" /> File New Case
          </button>
        </div>

        {/* Search and Filter Bar */}
        <div className="bg-white shadow rounded-lg p-4 mb-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="relative">
              <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search cases..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 w-full border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div className="flex items-center space-x-2">
              <FiFilter className="text-gray-400" />
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="w-full border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="all">All Status</option>
                <option value="Filed">Filed</option>
                <option value="Under Investigation">Under Investigation</option>
                <option value="In Court">In Court</option>
                <option value="Judgment Pending">Judgment Pending</option>
                <option value="Closed">Closed</option>
              </select>
            </div>
            <div>
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="w-full border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="all">All Types</option>
                <option value="Civil">Civil</option>
                <option value="Criminal">Criminal</option>
                <option value="Consumer">Consumer</option>
                <option value="Family">Family</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <button className="inline-flex items-center justify-center px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50">
              <FiDownload className="mr-2" /> Export
            </button>
          </div>
        </div>

        {/* Cases List */}
        <div className="bg-white shadow overflow-hidden sm:rounded-md">
          {filteredCases.length === 0 ? (
            <div className="text-center py-12">
              <FiFileText className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No cases found</h3>
              <p className="mt-1 text-sm text-gray-500">Get started by filing a new case.</p>
            </div>
          ) : (
            <ul className="divide-y divide-gray-200">
              {filteredCases.map((caseItem) => (
                <li key={caseItem._id} className="px-6 py-4 hover:bg-gray-50">
                  <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-3 mb-2">
                        <span className="text-sm font-medium text-blue-600">{caseItem.caseNumber}</span>
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getTypeColor(caseItem.type)}`}>
                          {caseItem.type}
                        </span>
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(caseItem.status)}`}>
                          {caseItem.status}
                        </span>
                      </div>
                      
                      <h3 className="text-lg font-medium text-gray-900 mb-1">{caseItem.title}</h3>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-2">
                        <div className="flex items-center text-sm text-gray-500">
                          <FiUsers className="mr-2 h-4 w-4" />
                          <span className="truncate">P: {caseItem.parties?.petitioner?.name}</span>
                        </div>
                        <div className="flex items-center text-sm text-gray-500">
                          <FiUsers className="mr-2 h-4 w-4" />
                          <span className="truncate">R: {caseItem.parties?.respondent?.name}</span>
                        </div>
                        <div className="flex items-center text-sm text-gray-500">
                          <FiCalendar className="mr-2 h-4 w-4" />
                          <span>Filed: {new Date(caseItem.filingDate).toLocaleDateString()}</span>
                        </div>
                        {caseItem.nextHearing && (
                          <div className="flex items-center text-sm text-gray-500">
                            <FiClock className="mr-2 h-4 w-4" />
                            <span>Next: {new Date(caseItem.nextHearing).toLocaleDateString()}</span>
                          </div>
                        )}
                      </div>

                      {caseItem.courtName && (
                        <p className="text-sm text-gray-500 mt-2">
                          Court: {caseItem.courtName} {caseItem.judgeName && `| Judge: ${caseItem.judgeName}`}
                        </p>
                      )}
                    </div>
                    
                    <div className="mt-4 lg:mt-0 lg:ml-4 flex space-x-2">
                      <button
                        onClick={() => viewCaseDetails(caseItem)}
                        className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                      >
                        <FiEye className="mr-1" /> View
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Case Form Modal */}
        {showForm && (
          <div className="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 max-w-4xl w-full max-h-[90vh] overflow-y-auto">
              <h2 className="text-2xl font-bold mb-4">File New Case</h2>
              <form onSubmit={handleSubmit}>
                <div className="space-y-6">
                  {/* Basic Information */}
                  <div className="border-b border-gray-200 pb-4">
                    <h3 className="text-lg font-medium text-gray-900 mb-4">Basic Information</h3>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Case Number</label>
                        <input
                          type="text"
                          required
                          value={formData.caseNumber}
                          onChange={(e) => setFormData({...formData, caseNumber: e.target.value})}
                          className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Case Type</label>
                        <select
                          value={formData.type}
                          onChange={(e) => setFormData({...formData, type: e.target.value})}
                          className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                        >
                          <option>Civil</option>
                          <option>Criminal</option>
                          <option>Consumer</option>
                          <option>Family</option>
                          <option>Other</option>
                        </select>
                      </div>
                      <div className="col-span-2">
                        <label className="block text-sm font-medium text-gray-700">Case Title</label>
                        <input
                          type="text"
                          required
                          value={formData.title}
                          onChange={(e) => setFormData({...formData, title: e.target.value})}
                          className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                        />
                      </div>
                      <div className="col-span-2">
                        <label className="block text-sm font-medium text-gray-700">Description</label>
                        <textarea
                          rows="3"
                          value={formData.description}
                          onChange={(e) => setFormData({...formData, description: e.target.value})}
                          className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Court Information */}
                  <div className="border-b border-gray-200 pb-4">
                    <h3 className="text-lg font-medium text-gray-900 mb-4">Court Information</h3>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Court Name</label>
                        <input
                          type="text"
                          value={formData.courtName}
                          onChange={(e) => setFormData({...formData, courtName: e.target.value})}
                          className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Judge Name</label>
                        <input
                          type="text"
                          value={formData.judgeName}
                          onChange={(e) => setFormData({...formData, judgeName: e.target.value})}
                          className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Filing Date</label>
                        <input
                          type="date"
                          value={formData.filingDate}
                          onChange={(e) => setFormData({...formData, filingDate: e.target.value})}
                          className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Next Hearing</label>
                        <input
                          type="date"
                          value={formData.nextHearing}
                          onChange={(e) => setFormData({...formData, nextHearing: e.target.value})}
                          className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Parties Information */}
                  <div className="border-b border-gray-200 pb-4">
                    <h3 className="text-lg font-medium text-gray-900 mb-4">Petitioner Details</h3>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="col-span-2">
                        <label className="block text-sm font-medium text-gray-700">Name</label>
                        <input
                          type="text"
                          required
                          value={formData.parties.petitioner.name}
                          onChange={(e) => setFormData({
                            ...formData,
                            parties: {
                              ...formData.parties,
                              petitioner: {...formData.parties.petitioner, name: e.target.value}
                            }
                          })}
                          className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Contact</label>
                        <input
                          type="text"
                          value={formData.parties.petitioner.contact}
                          onChange={(e) => setFormData({
                            ...formData,
                            parties: {
                              ...formData.parties,
                              petitioner: {...formData.parties.petitioner, contact: e.target.value}
                            }
                          })}
                          className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Lawyer Name</label>
                        <input
                          type="text"
                          value={formData.parties.petitioner.lawyer.name}
                          onChange={(e) => setFormData({
                            ...formData,
                            parties: {
                              ...formData.parties,
                              petitioner: {
                                ...formData.parties.petitioner,
                                lawyer: {...formData.parties.petitioner.lawyer, name: e.target.value}
                              }
                            }
                          })}
                          className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="border-b border-gray-200 pb-4">
                    <h3 className="text-lg font-medium text-gray-900 mb-4">Respondent Details</h3>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="col-span-2">
                        <label className="block text-sm font-medium text-gray-700">Name</label>
                        <input
                          type="text"
                          required
                          value={formData.parties.respondent.name}
                          onChange={(e) => setFormData({
                            ...formData,
                            parties: {
                              ...formData.parties,
                              respondent: {...formData.parties.respondent, name: e.target.value}
                            }
                          })}
                          className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Contact</label>
                        <input
                          type="text"
                          value={formData.parties.respondent.contact}
                          onChange={(e) => setFormData({
                            ...formData,
                            parties: {
                              ...formData.parties,
                              respondent: {...formData.parties.respondent, contact: e.target.value}
                            }
                          })}
                          className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Lawyer Name</label>
                        <input
                          type="text"
                          value={formData.parties.respondent.lawyer.name}
                          onChange={(e) => setFormData({
                            ...formData,
                            parties: {
                              ...formData.parties,
                              respondent: {
                                ...formData.parties.respondent,
                                lawyer: {...formData.parties.respondent.lawyer, name: e.target.value}
                              }
                            }
                          })}
                          className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                        />
                      </div>
                    </div>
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
                    File Case
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Case Details Modal */}
        {showDetails && selectedCase && (
          <div className="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 max-w-4xl w-full max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold text-gray-900">Case Details</h2>
                <button
                  onClick={() => setShowDetails(false)}
                  className="text-gray-400 hover:text-gray-500"
                >
                  <FiXCircle className="h-6 w-6" />
                </button>
              </div>
              
              <div className="space-y-6">
                {/* Case Header */}
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="flex items-center space-x-3 mb-2">
                    <span className="text-xl font-bold text-blue-600">{selectedCase.caseNumber}</span>
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getTypeColor(selectedCase.type)}`}>
                      {selectedCase.type}
                    </span>
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(selectedCase.status)}`}>
                      {selectedCase.status}
                    </span>
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900">{selectedCase.title}</h3>
                </div>

                {/* Court Information */}
                <div>
                  <h4 className="text-lg font-medium text-gray-900 mb-2">Court Information</h4>
                  <div className="grid grid-cols-2 gap-4 bg-gray-50 p-4 rounded-lg">
                    <div>
                      <p className="text-sm text-gray-500">Court Name</p>
                      <p className="text-sm font-medium">{selectedCase.courtName || 'Not specified'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Judge</p>
                      <p className="text-sm font-medium">{selectedCase.judgeName || 'Not specified'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Filing Date</p>
                      <p className="text-sm font-medium">{new Date(selectedCase.filingDate).toLocaleDateString()}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Next Hearing</p>
                      <p className="text-sm font-medium">
                        {selectedCase.nextHearing ? new Date(selectedCase.nextHearing).toLocaleDateString() : 'Not scheduled'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Parties Information */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h4 className="text-lg font-medium text-gray-900 mb-2">Petitioner</h4>
                    <div className="bg-gray-50 p-4 rounded-lg space-y-2">
                      <p><span className="text-sm text-gray-500">Name:</span> {selectedCase.parties?.petitioner?.name}</p>
                      <p><span className="text-sm text-gray-500">Contact:</span> {selectedCase.parties?.petitioner?.contact || 'N/A'}</p>
                      <p><span className="text-sm text-gray-500">Lawyer:</span> {selectedCase.parties?.petitioner?.lawyer?.name || 'N/A'}</p>
                    </div>
                  </div>
                  <div>
                    <h4 className="text-lg font-medium text-gray-900 mb-2">Respondent</h4>
                    <div className="bg-gray-50 p-4 rounded-lg space-y-2">
                      <p><span className="text-sm text-gray-500">Name:</span> {selectedCase.parties?.respondent?.name}</p>
                      <p><span className="text-sm text-gray-500">Contact:</span> {selectedCase.parties?.respondent?.contact || 'N/A'}</p>
                      <p><span className="text-sm text-gray-500">Lawyer:</span> {selectedCase.parties?.respondent?.lawyer?.name || 'N/A'}</p>
                    </div>
                  </div>
                </div>

                {/* Hearings History */}
                {selectedCase.hearings && selectedCase.hearings.length > 0 && (
                  <div>
                    <h4 className="text-lg font-medium text-gray-900 mb-2">Hearing History</h4>
                    <div className="bg-gray-50 p-4 rounded-lg">
                      {selectedCase.hearings.map((hearing, index) => (
                        <div key={index} className="mb-4 last:mb-0">
                          <p className="text-sm font-medium">{new Date(hearing.date).toLocaleDateString()}</p>
                          <p className="text-sm text-gray-600">{hearing.proceedings}</p>
                          {hearing.nextDate && (
                            <p className="text-sm text-blue-600">Next: {new Date(hearing.nextDate).toLocaleDateString()}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CaseTracking;