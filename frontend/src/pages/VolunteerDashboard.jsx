import React, { useState, useEffect, useContext, useMemo, useRef } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { MapPin, Target, CheckCircle } from 'lucide-react';
import TrackingMap from '../components/TrackingMap';
import { getSocket } from '../utils/socket';
import './Dashboard.css';

const VolunteerDashboard = () => {
  const { user, updateLocation } = useContext(AuthContext);
  const [requests, setRequests] = useState([]);
  const [trackingByRequest, setTrackingByRequest] = useState({});
  const [currentLocation, setCurrentLocation] = useState(user?.location || null);
  const [isLoading, setIsLoading] = useState(true);
  const [isLocating, setIsLocating] = useState(false);
  const socketRef = useRef(null);
  const watchRef = useRef(null);

  useEffect(() => {
    fetchPendingRequests();
  }, []);

  const acceptedAssignedIds = useMemo(() => {
    return requests
      .filter((r) => r.status === 'accepted' && r.assignedVolunteer?._id === user?._id)
      .map((r) => r._id);
  }, [requests, user?._id]);

  useEffect(() => {
    setCurrentLocation(user?.location || null);
  }, [user?.location]);

  useEffect(() => {
    if (!user?.token) return undefined;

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
              locationAddress: payload.locationAddress || current.locationAddress,
            },
          };
        }

        if (payload.type === 'request-location') {
          return {
            ...prev,
            [payload.requestId]: {
              ...current,
              requestLocation: payload.location,
              locationAddress: payload.locationAddress || current.locationAddress,
            },
          };
        }

        return prev;
      });

      if (payload.type === 'status' || payload.type === 'assignment') {
        fetchPendingRequests();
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

    acceptedAssignedIds.forEach((requestId) => {
      socket.emit('tracking:join', { requestId });
    });

    return () => {
      acceptedAssignedIds.forEach((requestId) => {
        socket.emit('tracking:leave', { requestId });
      });
    };
  }, [acceptedAssignedIds]);

  useEffect(() => {
    if (!acceptedAssignedIds.length || !socketRef.current || !('geolocation' in navigator)) {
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

        setCurrentLocation(location);

        acceptedAssignedIds.forEach((requestId) => {
          socketRef.current.emit('tracking:location:update', {
            requestId,
            ...location,
          });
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
  }, [acceptedAssignedIds]);

  const hydrateTrackingState = (requestData) => {
    setTrackingByRequest((prev) => {
      const next = { ...prev };
      requestData.forEach((req) => {
        next[req._id] = {
          requestLocation: req.location,
          locationAddress: req.locationAddress || '',
        };
      });
      return next;
    });
  };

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
      hydrateTrackingState(sortedData);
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
            const lat = position.coords.latitude;
            const lng = position.coords.longitude;
            await updateLocation(lat, lng);
            setCurrentLocation({ lat, lng });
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
    if (!currentLocation || !reqLocation) return 'Unknown';
    const loc1 = currentLocation;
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
                {(trackingByRequest[req._id]?.locationAddress || req.locationAddress) && (
                  <p className="req-address">{trackingByRequest[req._id]?.locationAddress || req.locationAddress}</p>
                )}
                <div className="req-map-wrap">
                  <TrackingMap
                    requestLocation={trackingByRequest[req._id]?.requestLocation || req.location}
                    volunteerLocation={req.status === 'accepted' ? currentLocation : null}
                    currentUserLocation={currentLocation}
                    showRoute={req.status === 'accepted' && !!currentLocation}
                  />
                </div>
                <div className="req-footer">
                  <span className="req-meta"><MapPin size={14}/> Distance: {calculateDistance(trackingByRequest[req._id]?.requestLocation || req.location)}</span>
                </div>
                {req.status === 'accepted' && req.assignedVolunteer?._id === user._id && (
                  <div className="live-chip">Live tracking shared with requester</div>
                )}
                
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
