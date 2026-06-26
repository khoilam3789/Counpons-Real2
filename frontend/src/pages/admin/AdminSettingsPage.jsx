import { useState, useEffect } from 'react';
import { api } from '../../utils/api';

const AdminSettingsPage = () => {
  const [formData, setFormData] = useState({
    heroTitle: '',
    heroSubtitle: '',
    aboutTitle: '',
    aboutDescription: ''
  });
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await api.get('/settings');
        if (res.data) {
          setFormData(res.data);
        }
      } catch (error) {
        console.error("Failed to fetch settings", error);
      } finally {
        setFetching(false);
      }
    };
    fetchSettings();
  }, []);

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.put('/admin/settings', formData);
      alert('Site settings updated successfully!');
    } catch (error) {
      console.error(error);
      alert('Failed to update site settings.');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) return (
    <div className="text-center p-5"><div className="spinner-border text-success"></div></div>
  );

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h4 className="m-0 fw-bold text-dark">Site Settings</h4>
      </div>

      <div className="admin-card">
        <div className="p-4 p-md-5">
          <form onSubmit={handleSubmit}>
            
            <h6 className="fw-bold mb-4 text-success border-bottom pb-2">Hero Section (Top Banner)</h6>
            <div className="row g-4 mb-5">
              <div className="col-12">
                <label className="form-label fw-semibold small text-muted text-uppercase">Hero Title</label>
                <input 
                  type="text" 
                  name="heroTitle" 
                  className="form-control admin-form-control" 
                  value={formData.heroTitle} 
                  onChange={handleChange} 
                />
              </div>
              <div className="col-12">
                <label className="form-label fw-semibold small text-muted text-uppercase">Hero Subtitle</label>
                <textarea 
                  name="heroSubtitle" 
                  className="form-control admin-form-control" 
                  rows="4" 
                  value={formData.heroSubtitle} 
                  onChange={handleChange} 
                ></textarea>
              </div>
            </div>

            <h6 className="fw-bold mb-4 text-success border-bottom pb-2">About Section (Bottom Page)</h6>
            <div className="row g-4 mb-4">
              <div className="col-12">
                <label className="form-label fw-semibold small text-muted text-uppercase">About Title</label>
                <input 
                  type="text" 
                  name="aboutTitle" 
                  className="form-control admin-form-control" 
                  value={formData.aboutTitle} 
                  onChange={handleChange} 
                />
              </div>
              <div className="col-12">
                <label className="form-label fw-semibold small text-muted text-uppercase">About Description</label>
                <textarea 
                  name="aboutDescription" 
                  className="form-control admin-form-control" 
                  rows="5" 
                  value={formData.aboutDescription} 
                  onChange={handleChange} 
                ></textarea>
              </div>
            </div>

            <div className="mt-5 pt-4 border-top text-end">
              <button type="submit" className="btn admin-btn-primary px-5 py-2 fs-6 shadow" disabled={loading}>
                {loading ? <i className="mdi mdi-loading mdi-spin me-2"></i> : <i className="mdi mdi-content-save me-2"></i>}
                Save Settings
              </button>
            </div>

          </form>
        </div>
      </div>
    </div>
  );
};

export default AdminSettingsPage;
