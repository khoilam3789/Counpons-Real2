import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { api } from '../../utils/api';

const AdminCouponFormPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditMode = !!id;

  const [formData, setFormData] = useState({
    store: '',
    title: '',
    discount: '',
    helperText: '',
    isCode: false,
    code: '',
    dealUrl: '',
    verified: false,
    isFeatured: false,
    expiryDate: '',
    status: 'active'
  });

  const [allStores, setAllStores] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    const init = async () => {
      try {
        // Fetch all stores to populate the dropdown
        const storesRes = await api.get('/admin/stores?limit=500');
        setAllStores(storesRes.data?.items || []);

        if (isEditMode) {
          const res = await api.get(`/admin/coupons/${id}`);
          const coupon = res.data;
          setFormData({
            ...coupon,
            store: coupon.store?._id || coupon.store,
            expiryDate: coupon.expiryDate ? new Date(coupon.expiryDate).toISOString().split('T')[0] : ''
          });
        }
      } catch (err) {
        console.error("Error initializing form", err);
        alert("Failed to load data.");
      } finally {
        setFetching(false);
      }
    };
    init();
  }, [id, isEditMode]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (type === 'checkbox') {
      setFormData(prev => ({ ...prev, [name]: checked }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (isEditMode) {
        await api.put(`/admin/coupons/${id}`, formData);
      } else {
        await api.post('/admin/coupons', formData);
      }
      navigate('/admin/coupons');
    } catch (err) {
      console.error(err);
      alert(err.message || 'Error saving coupon');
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
        <h4 className="m-0 fw-bold text-dark">{isEditMode ? 'Edit Coupon' : 'Add New Coupon'}</h4>
        <Link to="/admin/coupons" className="btn btn-outline-secondary rounded-3 fw-medium">
          <i className="mdi mdi-arrow-left me-1"></i> Back to Coupons
        </Link>
      </div>

      <div className="admin-card">
        <div className="p-4 p-md-5">
          <form onSubmit={handleSubmit}>
            <div className="row g-5">
              <div className="col-lg-8">
                <h6 className="fw-bold mb-4 text-success border-bottom pb-2">Coupon Details</h6>
                
                <div className="row g-4">
                  <div className="col-12">
                    <label className="form-label fw-semibold small text-muted text-uppercase">Coupon Title *</label>
                    <input type="text" name="title" className="form-control admin-form-control" value={formData.title} onChange={handleChange} required placeholder="e.g. 20% Off Storewide" />
                  </div>
                  
                  <div className="col-md-6">
                    <label className="form-label fw-semibold small text-muted text-uppercase">Discount Label</label>
                    <input type="text" name="discount" className="form-control admin-form-control" value={formData.discount} onChange={handleChange} placeholder="e.g. 20% OFF" />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label fw-semibold small text-muted text-uppercase">Associated Store *</label>
                    <select name="store" className="form-select admin-form-control bg-light" value={formData.store} onChange={handleChange} required>
                      <option value="">-- Select a Store --</option>
                      {allStores.map(store => (
                        <option key={store._id} value={store._id}>{store.name}</option>
                      ))}
                    </select>
                  </div>
                  
                  <div className="col-12">
                    <div className="bg-light p-3 rounded-3 border">
                      <div className="form-check form-switch mb-3 p-0 d-flex align-items-center">
                        <label className="form-check-label fw-bold text-dark m-0" htmlFor="isCode">Requires Coupon Code?</label>
                        <input className="form-check-input m-0 ms-3" type="checkbox" role="switch" name="isCode" id="isCode" checked={formData.isCode} onChange={handleChange} style={{ transform: 'scale(1.2)' }} />
                      </div>

                      {formData.isCode ? (
                        <div className="mb-0">
                          <label className="form-label fw-semibold small text-muted text-uppercase">Coupon Code</label>
                          <input type="text" name="code" className="form-control admin-form-control font-monospace text-primary fs-5 bg-white" value={formData.code} onChange={handleChange} placeholder="e.g. SAVE20" required={formData.isCode} />
                        </div>
                      ) : (
                        <div className="mb-0">
                          <label className="form-label fw-semibold small text-muted text-uppercase">Deal Link / Affiliate URL</label>
                          <input type="url" name="dealUrl" className="form-control admin-form-control bg-white" value={formData.dealUrl} onChange={handleChange} placeholder="https://..." />
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="col-12">
                    <label className="form-label fw-semibold small text-muted text-uppercase">Helper Text / Conditions</label>
                    <textarea name="helperText" className="form-control admin-form-control" rows="2" value={formData.helperText} onChange={handleChange} placeholder="e.g. Valid on orders over $50..."></textarea>
                  </div>
                </div>
              </div>

              <div className="col-lg-4">
                <div className="bg-light p-4 rounded-4 border border-light-subtle h-100 shadow-sm">
                  <h6 className="fw-bold mb-4 text-dark border-bottom pb-2">Status & Validation</h6>
                  
                  <div className="mb-4">
                    <label className="form-label fw-semibold small text-muted text-uppercase">Status</label>
                    <select name="status" className="form-select admin-form-control bg-white" value={formData.status} onChange={handleChange}>
                      <option value="active">Active</option>
                      <option value="draft">Draft</option>
                      <option value="expired">Expired</option>
                    </select>
                  </div>

                  <div className="mb-4">
                    <div className="form-check p-0 d-flex align-items-center bg-white p-3 rounded-3 border mb-3">
                      <input className="form-check-input m-0" type="checkbox" name="verified" id="verified" checked={formData.verified} onChange={handleChange} style={{ transform: 'scale(1.3)' }} />
                      <label className="form-check-label fw-medium text-dark ms-3" htmlFor="verified">
                        <i className="mdi mdi-check-decagram text-success me-1"></i>
                        Verified Working
                      </label>
                    </div>

                    <div className="form-check p-0 d-flex align-items-center bg-white p-3 rounded-3 border border-warning-subtle">
                      <input className="form-check-input m-0" type="checkbox" name="isFeatured" id="isFeatured" checked={formData.isFeatured} onChange={handleChange} style={{ transform: 'scale(1.3)' }} />
                      <label className="form-check-label fw-medium text-dark ms-3" htmlFor="isFeatured">
                        <i className="mdi mdi-star text-warning me-1"></i>
                        Deals of Today
                      </label>
                    </div>
                  </div>

                  <div className="mb-3">
                    <label className="form-label fw-semibold small text-muted text-uppercase">Expiry Date</label>
                    <input type="date" name="expiryDate" className="form-control admin-form-control bg-white" value={formData.expiryDate} onChange={handleChange} />
                    <div className="form-text small mt-1">Leave empty if it never expires</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-5 pt-4 border-top text-end">
              <Link to="/admin/coupons" className="btn btn-light border me-3 fw-bold rounded-3 px-4 py-2 text-secondary hover-bg-light">Cancel</Link>
              <button type="submit" className="btn admin-btn-primary px-5 py-2 fs-6 shadow" disabled={loading}>
                {loading ? <i className="mdi mdi-loading mdi-spin me-2"></i> : <i className="mdi mdi-content-save me-2"></i>}
                {isEditMode ? 'Update Coupon' : 'Save New Coupon'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AdminCouponFormPage;
