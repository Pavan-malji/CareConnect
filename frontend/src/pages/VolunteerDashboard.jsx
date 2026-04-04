import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { MapPin, Target, CheckCircle } from 'lucide-react';
import './Dashboard.css';

const VolunteerDashboard = () => {
  const { user, updateLocation } = useContext(AuthContext);
  const [requests, setRequests] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLocating, setIsLocating] = useState(false);

  useEffect(() => {
    fetchPendingRequests();
  }, []);

  const fetchPendingRequests = async () => {
    try {
      const { data } = await axios.get('/api/requests');
      // For volunteers, we show pending requests, or ones accepted by them
      const relevant = data.filter(r => r.status === 'pending' || (r.assignedVolunteer && r.assignedVolunteer._id === user._id));
      
      const sortedData = relevant.sort((a, b) => {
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

  const handleUpdateLocation = () => {
    setIsLocating(true);
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          try {
            await updateLocation(position.coords.latitude, position.coords.longitude);
            alert("Live location successfully updated! Matching logic refreshed.");
            fetchPendingRequests();
          } catch (error) {
            console.error("Failed to update location", error);
            alert("Failed to update location on the server.");
          } finally {
            setIsLocating(false);
          }
        },
        (error) => {
          alert("Could not get location. Please ensure location services are enabled.");
          setIsLocating(false);
        }
      );
    } else {
      alert("Geolocation is not supported by your browser.");
      setIsLocating(false);
    }
  };

  const handleAccept = async (id) => {
    try {
      await axios.put(`/api/requests/${id}/accept`);
      
      alert('Request accepted! Please proceed to the location.');
      fetchPendingRequests();
    } catch (error) {
      console.error('Error accepting request', error);
      alert('Failed to accept request');
    }
  };

  const handleComplete = async (id) => {
    try {
      await axios.put(`/api/requests/${id}/status`, { status: 'completed' });
      fetchPendingRequests();
    } catch (error) {
      console.error('Error completing request', error);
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

  const calculateDistance = (reqLocation) => {
    if (!user || !user.location || !reqLocation) return 'Unknown';
    const loc1 = user.location;
    const loc2 = reqLocation;
    
    // Haversine formula
    const R = 6371; // Earth's radius in km
    const dLat = (loc2.lat - loc1.lat) * Math.PI / 180;
    const dLon = (loc2.lng - loc1.lng) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(loc1.lat * Math.PI / 180) * Math.cos(loc2.lat * Math.PI / 180) *
              Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    const d = R * c;
    
    if (d < 1) {
      return `~${Math.round(d * 1000)} meters`;
    }
    return `~${d.toFixed(1)} km`;
  };

  return (
    <div className="dashboard-container container">
      <div className="dashboard-header flex justify-between items-start">
        <div>
          <h2>Volunteer Dashboard</h2>
          <p>Active requests matching your skills and location.</p>
        </div>
        <div className="flex flex-col items-end gap-2">
          <div className="status-badge status-accepted">
            Status: Available
          </div>
          <button 
            className="btn btn-outline text-sm" 
            onClick={handleUpdateLocation}
            disabled={isLocating}
          >
            <MapPin size={14} style={{ marginRight: '6px' }} />
            {isLocating ? 'Acquiring GPS...' : 'Update Live Location'}
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="loading">Loading requests...</div>
      ) : (
        <div className="requests-grid">
          {requests.length === 0 ? (
            <div className="empty-state glass-card">No active requests in your area.</div>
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
                  <span className="req-meta"><MapPin size={14}/> Distance: {calculateDistance(req.location)}</span>
                </div>
                
                <div className="req-actions">
                  {req.status === 'pending' && (
                    <button className="btn btn-primary w-100" onClick={() => handleAccept(req._id)}>
                      <Target size={16} style={{ marginRight: '0.5rem' }}/> Accept Request
                    </button>
                  )}
                  {req.status === 'accepted' && (
                    <button className="btn btn-secondary w-100 completion-btn" onClick={() => handleComplete(req._id)}>
                      <CheckCircle size={16} style={{ marginRight: '0.5rem' }}/> Mark Completed
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default VolunteerDashboard;
