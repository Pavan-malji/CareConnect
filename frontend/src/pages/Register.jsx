import React, { useState, useContext } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import './Auth.css';

const Register = () => {
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const initialRole = searchParams.get('role') || 'requester';

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: initialRole,
    lat: '',
    lng: ''
  });
  
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  
  const { register } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleGetLocation = () => {
    setIsLocating(true);
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setFormData({
            ...formData,
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
          setIsLocating(false);
        },
        (error) => {
          setError("Could not get location. Please allow location access.");
          setIsLocating(false);
        }
      );
    } else {
      setError("Geolocation is not supported by your browser.");
      setIsLocating(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.lat || !formData.lng) {
      setError("Location is required. Please click 'Get My Location'.");
      return;
    }

    setError('');
    setIsLoading(true);
    try {
      const payload = {
        name: formData.name,
        email: formData.email,
        password: formData.password,
        role: formData.role,
        location: { lat: parseFloat(formData.lat), lng: parseFloat(formData.lng) }
      };
      
      const user = await register(payload);
      if (user.role === 'requester') navigate('/requester');
      else if (user.role === 'volunteer') navigate('/volunteer');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card glass-card">
        <h2 className="auth-title">Create an Account</h2>
        <p className="auth-subtitle">Join us to help or get help</p>
        
        {error && <div className="auth-error">{error}</div>}
        
        <form onSubmit={handleSubmit}>
          <div className="role-selector">
            <button 
              type="button" 
              className={`btn ${formData.role === 'requester' ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setFormData({...formData, role: 'requester'})}
            >
              I Need Help
            </button>
            <button 
              type="button" 
              className={`btn ${formData.role === 'volunteer' ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setFormData({...formData, role: 'volunteer'})}
            >
              I Want to Help
            </button>
          </div>

          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input name="name" type="text" className="form-input" value={formData.name} onChange={handleChange} required />
          </div>
          
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input name="email" type="email" className="form-input" value={formData.email} onChange={handleChange} required />
          </div>
          
          <div className="form-group">
            <label className="form-label">Password</label>
            <input name="password" type="password" className="form-input" value={formData.password} onChange={handleChange} required minLength={6} />
          </div>

          <div className="form-group location-group">
            <label className="form-label">Location (Required for matching)</label>
            <button 
              type="button" 
              className="btn btn-outline" 
              onClick={handleGetLocation} 
              disabled={isLocating}
            >
              {isLocating ? 'Locating...' : (formData.lat ? 'Location Captured ✓' : '📍 Get My Location')}
            </button>
          </div>
          
          <button type="submit" className="btn btn-primary auth-submit" disabled={isLoading || !formData.lat}>
            {isLoading ? 'Creating Account...' : 'Register'}
          </button>
        </form>
        
        <div className="auth-footer">
          Already have an account? <Link to="/login">Login here</Link>
        </div>
      </div>
    </div>
  );
};

export default Register;
