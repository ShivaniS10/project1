import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Login.css';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false); // Added loading state
  
  const { login } = useAuth();
  const navigate = useNavigate();

  // Helper to handle the login logic (reused for both form and Dev button)
  const processLogin = async (emailToUse, passwordToUse) => {
    setError('');
    setLoading(true);

    try {
      const result = await login(emailToUse, passwordToUse);
      
      if (result.success) {
        const role = result.user?.role;
        // Redirect logic based on role
        if (role === 'vendor') {
          const hasProfile = Boolean(result.user?.vendorProfile);
          navigate(hasProfile ? '/vendor/dashboard' : '/vendor/onboarding');
        } else if (role === 'admin') {
          navigate('/admin/dashboard');
        } else {
          navigate('/buyer/dashboard'); // Default for buyers
        }
      } else {
        setError(result.message || 'Login failed');
      }
    } catch (err) {
      setError('An unexpected error occurred.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await processLogin(email, password);
  };

  // --- NEW: Quick Login for Development ---
  const handleDevLogin = (role) => {
    if (role === 'buyer') {
      // REPLACE with a real user from your database
      processLogin('test@example.com', 'password123'); 
    } else if (role === 'admin') {
      // REPLACE with a real admin from your database
      processLogin('admin@example.com', 'password123');
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <h1>Sign In</h1>
        
        <form onSubmit={handleSubmit} className="auth-form">
          {error && <div className="error-message">{error}</div>}
          
          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button 
            type="submit" 
            className="btn btn-primary btn-large"
            disabled={loading} // Disable while loading
          >
            {loading ? 'Signing In...' : 'Sign In'}
          </button>

          {/* --- DEV ONLY: Quick Login Buttons --- */}
          <div style={{ marginTop: '20px', borderTop: '1px solid #eee', paddingTop: '15px' }}>
            <p style={{ fontSize: '0.8rem', color: '#666', marginBottom: '10px' }}>
              Development Shortcuts:
            </p>
            <button 
              type="button" 
              onClick={() => handleDevLogin('buyer')}
              className="btn"
              style={{ backgroundColor: '#4CAF50', color: 'white', marginRight: '10px', fontSize: '0.8rem' }}
              disabled={loading}
            >
              Buyer Login
            </button>
            <button 
              type="button" 
              onClick={() => handleDevLogin('admin')}
              className="btn"
              style={{ backgroundColor: '#2196F3', color: 'white', fontSize: '0.8rem' }}
              disabled={loading}
            >
              Admin Login
            </button>
          </div>

        </form>

        <p className="auth-link">
          Don't have an account? <Link to="/register">Register here</Link>
        </p>
      </div>
    </div>
  );
};

export default Login;