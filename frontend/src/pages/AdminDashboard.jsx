import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { Target, Users, MapPin, Activity, Search } from 'lucide-react';
import './Dashboard.css';

const AdminDashboard = () => {
  const { user } = useContext(AuthContext);
  const [requests, setRequests] = useState([]);
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('requests'); // 'requests' | 'users'
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [suggestedVolunteers, setSuggestedVolunteers] = useState([]);
  const [isMatching, setIsMatching] = useState(false);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setIsLoading(true);
    try {
      const [reqRes, usersRes] = await Promise.all([
        axios.get('/api/requests'),
        axios.get('/api/users')
      ]);
      setRequests(reqRes.data);
      setUsers(usersRes.data);
    } catch (error) {
      console.error('Error fetching admin data', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'pending': return 'status-pending';
      case 'accepted': return 'status-accepted';
      case 'completed': return 'status-completed';
      default: return '';
    }
  };

  const calculateDistance = (loc1, loc2) => {
    if (!loc1 || !loc2) return 'Unknown';
    const R = 6371; 
    const dLat = (loc2.lat - loc1.lat) * Math.PI / 180;
    const dLon = (loc2.lng - loc1.lng) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(loc1.lat * Math.PI / 180) * Math.cos(loc2.lat * Math.PI / 180) *
              Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    const d = R * c;
    return d < 1 ? '< 1 km' : `~${Math.round(d)} km`;
  };

  const handleSmartMatch = async (request) => {
    setSelectedRequest(request);
    setIsMatching(true);
    try {
      const { data } = await axios.get(`/api/requests/${request._id}/match`);
      // data returns `{ message, match }` if successful
      if (data.match) {
        setSuggestedVolunteers([data.match]);
      } else {
        setSuggestedVolunteers([]);
        alert('No available volunteers found within range.');
      }
    } catch (error) {
      console.error('Error finding match', error);
      alert(error.response?.data?.message || 'Failed to trigger match logic.');
    } finally {
      setIsMatching(false);
    }
  };

  const assignVolunteer = async (volunteerId) => {
    try {
      await axios.put(`/api/requests/${selectedRequest._id}/assign`, { volunteerId });
      alert('Volunteer successfully assigned to this emergency!');
      setSelectedRequest(null);
      setSuggestedVolunteers([]);
      fetchDashboardData();
    } catch (error) {
      console.error('Error assigning volunteer', error);
      alert('Failed to assign volunteer');
    }
  };

  return (
    <div className="dashboard-container container mx-auto px-4 max-w-[1400px]">
      <div className="dashboard-header flex justify-between items-start mb-8">
        <div>
          <h2 className="text-3xl font-bold text-[#074469]">Command Center</h2>
          <p className="text-on-surface-variant">Global overview of operations, users, and intelligent dispatching.</p>
        </div>
        <div className="flex gap-4">
          <div className="glass-card px-6 py-3 border border-outline-variant/30 flex flex-col items-center">
            <span className="text-xl font-bold text-primary">{requests.length}</span>
            <span className="text-xs uppercase text-on-surface-variant font-bold">Total Operations</span>
          </div>
          <div className="glass-card px-6 py-3 border border-outline-variant/30 flex flex-col items-center">
            <span className="text-xl font-bold text-[#2c694f]">{users.filter(u => u.role === 'volunteer').length}</span>
            <span className="text-xs uppercase text-on-surface-variant font-bold">Active Volunteers</span>
          </div>
        </div>
      </div>

      <div className="flex gap-4 mb-6 border-b border-outline-variant/20 pb-4">
        <button 
          onClick={() => setActiveTab('requests')} 
          className={`px-6 py-2 rounded-full font-bold transition-all ${activeTab === 'requests' ? 'bg-[#074469] text-white shadow-md' : 'bg-surface-container-low text-[#41474e] hover:bg-surface-container'}`}
        >
          <Activity size={16} className="inline mr-2" /> Operations Map
        </button>
        <button 
          onClick={() => setActiveTab('users')} 
          className={`px-6 py-2 rounded-full font-bold transition-all ${activeTab === 'users' ? 'bg-[#074469] text-white shadow-md' : 'bg-surface-container-low text-[#41474e] hover:bg-surface-container'}`}
        >
          <Users size={16} className="inline mr-2" /> Global User Roster
        </button>
      </div>

      {isLoading ? (
        <div className="loading flex justify-center py-20 text-primary font-bold animate-pulse">Establishing secure connection...</div>
      ) : activeTab === 'requests' ? (
        <div className="grid grid-cols-1 gap-6">
          {requests.length === 0 ? (
            <div className="empty-state glass-card p-12 text-center text-on-surface-variant">No active requests logged in the network.</div>
          ) : (
            requests.map(req => (
              <div key={req._id} className="request-card glass-card flex flex-col md:flex-row justify-between items-center gap-6 shadow-md relative overflow-hidden" style={{ border: '2px solid #074469' }}>
                <div className="flex-1 w-full">
                  <div className="req-header mb-2 flex items-center gap-3">
                    <span className={`req-type type-${req.type} text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider`}>{req.type}</span>
                    <span className={`req-status ${getStatusColor(req.status)} text-xs font-bold px-3 py-1 rounded-full uppercase`}>{req.status}</span>
                    <span className="text-xs text-on-surface-variant font-semibold ml-2"><MapPin size={12} className="inline mr-1"/> Logged Coordinates</span>
                  </div>
                  <h3 className="text-xl font-bold text-[#191c1e] mb-1">{req.title}</h3>
                  <p className="req-desc text-[#41474e] text-sm max-w-2xl">{req.description}</p>
                </div>
                
                <div className="w-full md:w-auto flex flex-col items-center gap-3 shrink-0">
                  {req.status === 'pending' ? (
                    <button 
                      className="btn btn-primary w-full shadow-lg hover:shadow-xl active:scale-95 whitespace-nowrap"
                      onClick={() => handleSmartMatch(req)}
                      disabled={isMatching}
                    >
                      <Search size={16} style={{ marginRight: '0.5rem' }}/> 
                      Analyze & Dispatch AI Match
                    </button>
                  ) : (
                    <div className="bg-surface-container-high px-6 py-3 rounded-xl border border-outline-variant/30 text-center w-full">
                      <span className="block text-xs font-bold text-on-surface-variant uppercase mb-1">Assigned Volunteer</span>
                      <span className="block text-sm font-bold text-[#2c694f]">
                        {req.assignedVolunteer ? req.assignedVolunteer.name : 'Unknown'}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {users.map(u => (
            <div key={u._id} className="glass-card p-6 border border-outline-variant/30 rounded-3xl relative">
              <div className="flex justify-between items-start mb-4">
                <h3 className="text-lg font-bold text-[#191c1e]">{u.name}</h3>
                <span className={`text-xs font-bold px-3 py-1 rounded-full uppercase ${u.role === 'volunteer' ? 'bg-[#e7f7ed] text-[#2c694f]' : u.role === 'admin' ? 'bg-error-container text-on-error-container' : 'bg-surface-container-high text-[#191c1e]'}`}>
                  {u.role}
                </span>
              </div>
              <p className="text-sm text-on-surface-variant mb-2 font-medium">{u.email}</p>
              <div className="text-xs text-[#074469] font-bold mt-4 flex items-center gap-1">
                <MapPin size={12}/> ID: {u._id.substring(0, 8)}...
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Dispatch Modal */}
      {selectedRequest && (
        <div className="modal-overlay fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4 animate-fade-in">
          <div className="modal-content bg-surface-container-lowest rounded-3xl p-8 max-w-lg w-full shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-[#074469] to-[#2c694f]"></div>
            <h3 className="text-2xl font-bold text-[#074469] mb-2 mt-2">Intelligent Dispatch Network</h3>
            <p className="text-sm font-medium text-on-surface-variant mb-6">Running proximity and availability analysis for: <span className="font-bold text-[#191c1e]">{selectedRequest.title}</span></p>
            
            {isMatching ? (
              <div className="py-12 flex flex-col items-center">
                <div className="w-12 h-12 border-4 border-[#074469]/20 border-t-[#074469] animate-spin rounded-full mb-4"></div>
                <span className="text-sm font-bold text-[#074469] animate-pulse">Calculating optimal routes...</span>
              </div>
            ) : suggestedVolunteers.length > 0 ? (
              <div className="space-y-4 mb-8">
                {suggestedVolunteers.map(vol => (
                  <div key={vol._id} className="bg-surface-container-low p-5 rounded-2xl border-2 border-[#2c694f] relative">
                    <span className="absolute -top-3 right-4 bg-[#2c694f] text-white text-xs font-bold px-3 py-1 rounded-full shadow-md">Best Match</span>
                    <h4 className="text-lg font-bold text-[#191c1e] mb-1">{vol.name}</h4>
                    <p className="text-sm font-medium text-on-surface-variant mb-3 flex items-center gap-2">
                       <Target size={14} className="text-[#2c694f]"/> Distance: {calculateDistance(selectedRequest.location, vol.location)}
                    </p>
                    <button 
                      onClick={() => assignVolunteer(vol._id)}
                      className="w-full bg-[#2c694f] hover:bg-[#1a4030] text-white py-3 rounded-xl font-bold shadow-md transition-all active:scale-95 focus:ring-4 focus:ring-[#2c694f]/20"
                    >
                      Authorize Dispatch Alert
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-12 text-center text-on-surface-variant font-medium bg-error-container/20 rounded-2xl mb-8">
                No available volunteers found within range.
              </div>
            )}
            
            <button 
              className="w-full bg-surface-container font-bold text-[#41474e] py-3 rounded-xl hover:bg-outline-variant/20 transition-colors"
              onClick={() => setSelectedRequest(null)}
            >
              Abort Dispatch Sequence
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
