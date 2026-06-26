import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './AdminLoginPage.css';

const AdminLoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(email, password);
      navigate('/admin');
    } catch (err) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-login-page">
      <div className="admin-login-container shadow-lg">
        <div className="admin-login-header text-center">
          <i className="mdi mdi-shield-crown text-success" style={{ fontSize: '3.5rem' }}></i>
          <h3 className="mt-2 fw-bold text-dark">Admin Portal</h3>
          <p className="text-muted mb-4">Sign in to manage CouponReals</p>
        </div>
        
        {error && (
          <div className="alert alert-danger py-2 d-flex align-items-center" role="alert">
            <i className="mdi mdi-alert-circle-outline me-2 fs-5"></i>
            <small>{error}</small>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="form-label text-muted fw-semibold small text-uppercase" style={{ letterSpacing: '0.5px' }}>Email Address</label>
            <div className="input-group">
              <span className="input-group-text bg-light border-end-0">
                <i className="mdi mdi-email-outline text-muted"></i>
              </span>
              <input 
                type="email" 
                className="form-control border-start-0 ps-0 bg-light admin-login-input" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@couponreals.com"
                required 
              />
            </div>
          </div>
          <div className="mb-5">
            <label className="form-label text-muted fw-semibold small text-uppercase" style={{ letterSpacing: '0.5px' }}>Password</label>
            <div className="input-group">
              <span className="input-group-text bg-light border-end-0">
                <i className="mdi mdi-lock-outline text-muted"></i>
              </span>
              <input 
                type="password" 
                className="form-control border-start-0 ps-0 bg-light admin-login-input" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required 
              />
            </div>
          </div>
          <button 
            type="submit" 
            className="btn btn-success w-100 py-3 fw-bold admin-login-btn text-uppercase"
            disabled={loading}
          >
            {loading ? (
              <><span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span> Authenticating...</>
            ) : (
              'Secure Sign In'
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AdminLoginPage;
