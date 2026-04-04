import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { PlusCircle, Clock, MapPin } from 'lucide-react';
import './Dashboard.css';

const RequesterDashboard = () => {
  const { user } = useContext(AuthContext);
  const [requests, setRequests] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Form State
  const [formData, setFormData] = useState({
    title: '',
    type: 'emergency',
    description: ''
  });

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      const { data } = await axios.get('/api/requests');
      
      // Sort logic: pending first, then accepted, then completed. If same status, newest first.
      const sortedData = data.sort((a, b) => {
        const order = { 'pending': 0, 'accepted': 1, 'completed': 2 };
        const statusDiff = (order[a.status] ?? 3) - (order[b.status] ?? 3);
        if (statusDiff !== 0) return statusDiff;
        return new Date(b.createdAt) - new Date(a.createdAt);
      });
      
      setRequests(sortedData);
    } catch (error) {
      console.error('Error fetching requests', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateRequest = async (e) => {
    e.preventDefault();
    
    // Request current location from browser
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          try {
            const { latitude, longitude } = position.coords;
            await axios.post('/api/requests', {
              ...formData,
              location: { lat: latitude, lng: longitude }
            });
            setIsModalOpen(false);
            setFormData({ title: '', type: 'emergency', description: '' });
            fetchRequests();
          } catch (error) {
            console.error('Error creating request', error);
            alert('Failed to create request');
          }
        },
        async (error) => {
          console.warn("Geolocation failed or denied, falling back to profile location.");
          // Fallback to profile location if GPS fails
          try {
            await axios.post('/api/requests', {
              ...formData,
              location: user.location
            });
            setIsModalOpen(false);
            setFormData({ title: '', type: 'emergency', description: '' });
            fetchRequests();
          } catch (err) {
            console.error('Error creating request with fallback', err);
            alert('Failed to create request. Please enable location.');
          }
        }
      );
    } else {
      // Browser doesn't support geolocation
      handleCreateRequestWithFallback();
    }
  };

  const handleCreateRequestWithFallback = async () => {
    try {
      await axios.post('/api/requests', {
        ...formData,
        location: user.location
      });
      setIsModalOpen(false);
      setFormData({ title: '', type: 'emergency', description: '' });
      fetchRequests();
    } catch (error) {
      console.error('Error creating request', error);
      alert('Failed to create request');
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

  return (
    <div className="dashboard-container container">
      <div className="dashboard-header">
        <div>
          <h2>Requester Dashboard</h2>
          <p>Manage your aid requests and live statuses</p>
        </div>
        <button className="btn btn-accent" onClick={() => setIsModalOpen(true)}>
          <PlusCircle size={18} style={{ marginRight: '0.5rem' }} /> New Request
        </button>
      </div>

      {isLoading ? (
        <div className="loading">Loading requests...</div>
      ) : (
        <div className="requests-grid">
          {requests.length === 0 ? (
            <div className="empty-state glass-card">No requests found. Create one.</div>
          ) : (
            requests.map(req => (
              <div key={req._id} className="request-card glass-card" style={{ border: '2px solid #074469' }}>
                <div className="req-header">
                  <span className={`req-type type-${req.type}`}>{req.type.toUpperCase()}</span>
                  <span className={`req-status ${getStatusColor(req.status)}`}>{req.status}</span>
                </div>
                <h3>{req.title}</h3>
                <p className="req-desc">{req.description}</p>
                <div className="req-footer">
                  <span className="req-meta"><MapPin size={14}/> Location tracked</span>
                  <span className="req-meta"><Clock size={14}/> {new Date(req.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content glass-card">
            <h3>Create New Request</h3>
            <form onSubmit={handleCreateRequest}>
              <div className="form-group">
                <label className="form-label">Title / Headline</label>
                <input 
                  type="text" 
                  className="form-input" 
                  value={formData.title}
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
                  required 
                />
              </div>
              <div className="form-group">
                <label className="form-label">Urgency / Type</label>
                <select 
                  className="form-input"
                  value={formData.type}
                  onChange={(e) => setFormData({...formData, type: e.target.value})}
                >
                  <option value="emergency">Emergency Response</option>
                  <option value="food">Food & Supplies</option>
                  <option value="blood">Blood Donation</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Detailed Description</label>
                <textarea 
                  className="form-input" 
                  rows="4"
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  required
                ></textarea>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-outline" onClick={() => setIsModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn btn-accent">Submit Request</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default RequesterDashboard;
