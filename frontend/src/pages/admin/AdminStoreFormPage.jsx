import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { api } from '../../utils/api';

const AdminStoreFormPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditMode = !!id;

  const [formData, setFormData] = useState({
    name: '',
    title: '',
    websiteUrl: '',
    affiliateUrl: '',
    description: '',
    categories: [],
    ratingValue: 0,
    ratingCount: 0,
    isPopular: false,
    status: 'active',
    logo: ''
  });

  const [allCategories, setAllCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(isEditMode);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    const init = async () => {
      try {
        const catRes = await api.get('/categories');
        setAllCategories(catRes.data || []);

        if (isEditMode) {
          const res = await api.get(`/admin/stores/${id}`);
          const store = res.data;
          setFormData({
            ...store,
            categories: store.categories ? store.categories.map(c => typeof c === 'object' ? c._id : c) : []
          });
        }
      } catch (err) {
        console.error("Error initializing form", err);
        alert("Failed to load data. Make sure backend is running.");
      } finally {
        setFetching(false);
      }
    };
    init();
  }, [id, isEditMode]);

  const handleChange = (e) => {
    const { name, value, type, checked, options } = e.target;
    
    if (type === 'checkbox') {
      setFormData(prev => ({ ...prev, [name]: checked }));
    } else if (type === 'select-multiple') {
      const selectedValues = Array.from(options).filter(opt => opt.selected).map(opt => opt.value);
      setFormData(prev => ({ ...prev, [name]: selectedValues }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleLogoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const uploadData = new FormData();
    uploadData.append('image', file);

    setUploading(true);
    try {
      const res = await api.post('/admin/uploads/image', uploadData, true);
      if (res.success && res.data && res.data.url) {
        setFormData(prev => ({ ...prev, logo: res.data.url }));
      } else {
        alert('Upload succeeded but no image URL was returned.');
      }
    } catch (err) {
      console.error(err);
      alert(err.message || 'Failed to upload image');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (isEditMode) {
        await api.put(`/admin/stores/${id}`, formData);
      } else {
        await api.post('/admin/stores', formData);
      }
      navigate('/admin/stores');
    } catch (err) {
      console.error(err);
      alert(err.message || 'Error saving store');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) return (
    <div className="d-flex justify-content-center align-items-center" style={{ height: '50vh' }}>
      <div className="spinner-border text-success"></div>
    </div>
  );

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h4 className="m-0 fw-bold text-dark">{isEditMode ? 'Edit Store' : 'Add New Store'}</h4>
        <Link to="/admin/stores" className="btn btn-outline-secondary rounded-3 fw-medium">
          <i className="mdi mdi-arrow-left me-1"></i> Back to Stores
        </Link>
      </div>

      <div className="admin-card">
        <div className="p-4 p-md-5">
          <form onSubmit={handleSubmit}>
            <div className="row g-5">
              <div className="col-lg-8">
                <h6 className="fw-bold mb-4 text-success border-bottom pb-2">Basic Information</h6>
                <div className="row g-4">
                  <div className="col-md-6">
                    <label className="form-label fw-semibold small text-muted text-uppercase">Store Name *</label>
                    <input type="text" name="name" className="form-control admin-form-control" value={formData.name} onChange={handleChange} required />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label fw-semibold small text-muted text-uppercase">SEO Title</label>
                    <input type="text" name="title" className="form-control admin-form-control" value={formData.title} onChange={handleChange} placeholder="e.g. Amazon Promo Codes 2025" />
                  </div>
                  
                  <div className="col-md-6">
                    <label className="form-label fw-semibold small text-muted text-uppercase">Website URL</label>
                    <input type="url" name="websiteUrl" className="form-control admin-form-control" value={formData.websiteUrl} onChange={handleChange} placeholder="https://..." />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label fw-semibold small text-muted text-uppercase">Affiliate URL</label>
                    <input type="url" name="affiliateUrl" className="form-control admin-form-control" value={formData.affiliateUrl} onChange={handleChange} placeholder="https://..." />
                  </div>

                  <div className="col-12">
                    <label className="form-label fw-semibold small text-muted text-uppercase">Description</label>
                    <textarea name="description" className="form-control admin-form-control" rows="6" value={formData.description} onChange={handleChange} placeholder="HTML content is supported..."></textarea>
                  </div>
                </div>
              </div>

              <div className="col-lg-4">
                <div className="bg-light p-4 rounded-4 border border-light-subtle h-100 shadow-sm">
                  <h6 className="fw-bold mb-4 text-dark border-bottom pb-2">Settings & Media</h6>
                  
                  <div className="mb-4">
                    <label className="form-label fw-semibold small text-muted text-uppercase">Status</label>
                    <select name="status" className="form-select admin-form-control bg-white" value={formData.status} onChange={handleChange}>
                      <option value="active">Active (Visible)</option>
                      <option value="inactive">Inactive (Hidden)</option>
                    </select>
                  </div>

                  <div className="mb-4">
                    <div className="form-check form-switch p-0 d-flex align-items-center justify-content-between">
                      <label className="form-check-label fw-medium text-dark m-0" htmlFor="isPopular">Featured / Popular</label>
                      <input className="form-check-input m-0 ms-2" type="checkbox" role="switch" name="isPopular" id="isPopular" checked={formData.isPopular} onChange={handleChange} style={{ transform: 'scale(1.2)' }} />
                    </div>
                  </div>

                  <div className="mb-4">
                    <label className="form-label fw-semibold small text-muted text-uppercase">Categories</label>
                    <select name="categories" multiple className="form-select admin-form-control bg-white" value={formData.categories} onChange={handleChange} style={{ height: '150px' }}>
                      {allCategories.map(c => (
                        <option key={c._id} value={c._id}>{c.name}</option>
                      ))}
                    </select>
                    <div className="form-text small mt-2"><i className="mdi mdi-information-outline me-1"></i>Hold Ctrl/Cmd to select multiple</div>
                  </div>

                  <div className="mb-3">
                    <label className="form-label fw-semibold small text-muted text-uppercase">Store Logo</label>
                    <div className="d-flex flex-column align-items-center bg-white border rounded-3 p-4 mb-3 text-center shadow-sm">
                      {formData.logo ? (
                        <img src={formData.logo} alt="Preview" style={{ maxWidth: '120px', maxHeight: '120px', objectFit: 'contain' }} />
                      ) : (
                        <div className="text-muted"><i className="mdi mdi-image-plus fs-1 text-light-subtle"></i><br/><small>No logo uploaded</small></div>
                      )}
                    </div>
                    <div className="mb-2">
                      <input 
                        type="file" 
                        accept="image/*" 
                        className="form-control form-control-sm" 
                        onChange={handleLogoUpload} 
                        disabled={uploading} 
                      />
                      {uploading && <div className="form-text text-success small mt-1"><i className="mdi mdi-loading mdi-spin me-1"></i>Uploading to Cloudinary...</div>}
                    </div>
                    <input type="url" name="logo" className="form-control form-control-sm border-secondary-subtle" value={formData.logo} onChange={handleChange} placeholder="Or paste https://example.com/logo.png" />
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-5 pt-4 border-top text-end">
              <Link to="/admin/stores" className="btn btn-light border me-3 fw-bold rounded-3 px-4 py-2 text-secondary hover-bg-light">Cancel</Link>
              <button type="submit" className="btn admin-btn-primary px-5 py-2 fs-6 shadow" disabled={loading}>
                {loading ? <i className="mdi mdi-loading mdi-spin me-2"></i> : <i className="mdi mdi-content-save me-2"></i>}
                {isEditMode ? 'Update Store Details' : 'Save New Store'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AdminStoreFormPage;
