import React, { useState, useEffect, useContext, useMemo, useRef } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { PlusCircle, Clock, MapPin } from 'lucide-react';
import TrackingMap from '../components/TrackingMap';
import { getSocket } from '../utils/socket';
import './Dashboard.css';

const RequesterDashboard = () => {
  const { user } = useContext(AuthContext);
  const [requests, setRequests] = useState([]);
  const [trackingByRequest, setTrackingByRequest] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const socketRef = useRef(null);
  const watchRef = useRef(null);
  
  // Form State
  const [formData, setFormData] = useState({
    title: '',
    type: 'emergency',
    description: ''
  });

  useEffect(() => {
    fetchRequests();
  }, []);

  const acceptedRequestIds = useMemo(() => {
    return requests
      .filter((req) => req.status === 'accepted' && req.assignedVolunteer)
      .map((req) => req._id);
  }, [requests]);

  useEffect(() => {
    if (!user?.token) {
      return undefined;
    }

    const socket = getSocket(user.token);
    socketRef.current = socket;

    const onTrackingUpdate = (payload) => {
      if (!payload?.requestId) return;

      setTrackingByRequest((prev) => {
        const current = prev[payload.requestId] || {};

        if (payload.type === 'live-location' && payload.actorRole === 'requester') {
          return {
            ...prev,
            [payload.requestId]: {
              ...current,
              requestLocation: payload.location,
            },
          };
        }

        if (payload.type === 'live-location' && payload.actorRole === 'volunteer') {
          return {
            ...prev,
            [payload.requestId]: {
              ...current,
              volunteerLocation: payload.location,
            },
          };
        }

        if (payload.type === 'request-location') {
          return {
            ...prev,
            [payload.requestId]: {
              ...current,
              requestLocation: payload.location,
              locationAddress: payload.locationAddress,
            },
          };
        }

        return prev;
      });

      if (payload.type === 'status' || payload.type === 'assignment') {
        fetchRequests();
      }
    };

    socket.on('tracking:update', onTrackingUpdate);

    return () => {
      socket.off('tracking:update', onTrackingUpdate);
    };
  }, [user?.token]);

  useEffect(() => {
    const socket = socketRef.current;
    if (!socket) return undefined;

    acceptedRequestIds.forEach((requestId) => {
      socket.emit('tracking:join', { requestId });
    });

    return () => {
      acceptedRequestIds.forEach((requestId) => {
        socket.emit('tracking:leave', { requestId });
      });
    };
  }, [acceptedRequestIds]);

  useEffect(() => {
    if (!acceptedRequestIds.length || !socketRef.current || !('geolocation' in navigator)) {
      if (watchRef.current !== null) {
        navigator.geolocation.clearWatch(watchRef.current);
        watchRef.current = null;
      }
      return undefined;
    }

    watchRef.current = navigator.geolocation.watchPosition(
      (position) => {
        const location = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };

        acceptedRequestIds.forEach((requestId) => {
          socketRef.current.emit('tracking:location:update', {
            requestId,
            ...location,
          });
        });

        setTrackingByRequest((prev) => {
          const next = { ...prev };
          acceptedRequestIds.forEach((requestId) => {
            next[requestId] = {
              ...(next[requestId] || {}),
              requestLocation: location,
            };
          });
          return next;
        });
      },
      () => {},
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 15000 }
    );

    return () => {
      if (watchRef.current !== null) {
        navigator.geolocation.clearWatch(watchRef.current);
        watchRef.current = null;
      }
    };
  }, [acceptedRequestIds]);

  const resolveAddressFromCoords = async (lat, lng) => {
    const nominatimUrl = import.meta.env.VITE_NOMINATIM_URL || 'https://nominatim.openstreetmap.org/reverse';

    try {
      const { data } = await axios.get(nominatimUrl, {
        params: {
          format: 'jsonv2',
          lat,
          lon: lng,
        },
      });

      return data?.display_name || '';
    } catch (_error) {
      return '';
    }
  };

  const hydrateTrackingState = (requestData) => {
    setTrackingByRequest((prev) => {
      const next = { ...prev };
      requestData.forEach((req) => {
        next[req._id] = {
          requestLocation: req.location,
          volunteerLocation: req.assignedVolunteer?.location || null,
          locationAddress: req.locationAddress || '',
        };
      });
      return next;
    });
  };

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
      hydrateTrackingState(sortedData);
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
            const locationAddress = await resolveAddressFromCoords(latitude, longitude);

            await axios.post('/api/requests', {
              ...formData,
              location: { lat: latitude, lng: longitude },
              locationAddress,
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
              location: user.location,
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
                {(trackingByRequest[req._id]?.locationAddress || req.locationAddress) && (
                  <p className="req-address">{trackingByRequest[req._id]?.locationAddress || req.locationAddress}</p>
                )}
                <div className="req-map-wrap">
                  <TrackingMap
                    requestLocation={trackingByRequest[req._id]?.requestLocation || req.location}
                    volunteerLocation={trackingByRequest[req._id]?.volunteerLocation || req.assignedVolunteer?.location}
                    currentUserLocation={trackingByRequest[req._id]?.requestLocation || req.location}
                    showRoute={req.status === 'accepted' && !!(trackingByRequest[req._id]?.volunteerLocation || req.assignedVolunteer?.location)}
                  />
                </div>
                <div className="req-footer">
                  <span className="req-meta"><MapPin size={14}/> Location tracked</span>
                  <span className="req-meta"><Clock size={14}/> {new Date(req.createdAt).toLocaleDateString()}</span>
                </div>
                {req.status === 'accepted' && (
                  <div className="live-chip">Live volunteer tracking active</div>
                )}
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
