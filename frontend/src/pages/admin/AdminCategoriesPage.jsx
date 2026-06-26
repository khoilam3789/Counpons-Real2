import { useState, useEffect } from 'react';
import { api } from '../../utils/api';

const AdminCategoriesPage = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    icon: 'mdi-tag-outline',
    type: 'store',
    status: 'active'
  });
  const [editId, setEditId] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/categories?limit=500&type=store_related');
      setCategories(res.data?.items || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleEdit = (cat) => {
    setFormData({
      name: cat.name,
      description: cat.description || '',
      icon: cat.icon || 'mdi-tag-outline',
      type: cat.type,
      status: cat.status
    });
    setEditId(cat._id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Delete this category?")) {
      try {
        await api.delete(`/admin/categories/${id}`);
        fetchCategories();
      } catch (err) {
        alert("Failed to delete. Make sure backend is running.");
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (editId) {
        await api.put(`/admin/categories/${editId}`, formData);
      } else {
        await api.post('/admin/categories', formData);
      }
      setShowForm(false);
      setEditId(null);
      setFormData({ name: '', description: '', icon: 'mdi-tag-outline', type: 'store', status: 'active' });
      fetchCategories();
    } catch (err) {
      alert(err.message || "Failed to save category");
    } finally {
      setSubmitting(false);
    }
  };

  const cancelEdit = () => {
    setShowForm(false);
    setEditId(null);
    setFormData({ name: '', description: '', icon: 'mdi-tag-outline', type: 'store', status: 'active' });
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h4 className="m-0 fw-bold text-dark">Store Categories</h4>
        {!showForm && (
          <button onClick={() => setShowForm(true)} className="btn btn-success fw-bold rounded-3 px-4 shadow-sm">
            <i className="mdi mdi-plus me-1"></i> Add Store Category
          </button>
        )}
      </div>

      {showForm && (
        <div className="admin-card mb-4 shadow-lg border-success border-top border-4">
          <div className="p-4 border-bottom bg-light">
            <h5 className="fw-bold m-0 text-success">{editId ? 'Edit Store Category' : 'Create New Store Category'}</h5>
          </div>
          <div className="p-4 bg-white">
            <form onSubmit={handleSubmit}>
              <div className="row g-4">
                <div className="col-md-6">
                  <label className="form-label small fw-bold text-muted text-uppercase">Category Name *</label>
                  <input type="text" name="name" className="form-control admin-form-control bg-light" value={formData.name} onChange={handleChange} required />
                </div>
                <div className="col-md-3">
                  <label className="form-label small fw-bold text-muted text-uppercase">Type</label>
                  <select name="type" className="form-select admin-form-control bg-light" value={formData.type} onChange={handleChange}>
                    <option value="store">Store Only</option>
                    <option value="both">Both (Store & Blog)</option>
                  </select>
                </div>
                <div className="col-md-3">
                  <label className="form-label small fw-bold text-muted text-uppercase">Icon (MDI Class)</label>
                  <div className="input-group">
                    <span className="input-group-text bg-light border-end-0"><i className={`mdi ${formData.icon}`}></i></span>
                    <input type="text" name="icon" className="form-control admin-form-control border-start-0 ps-0 bg-light" value={formData.icon} onChange={handleChange} placeholder="mdi-tag" />
                  </div>
                </div>
                <div className="col-md-9">
                  <label className="form-label small fw-bold text-muted text-uppercase">Description</label>
                  <input type="text" name="description" className="form-control admin-form-control bg-light" value={formData.description} onChange={handleChange} />
                </div>
                <div className="col-md-3">
                  <label className="form-label small fw-bold text-muted text-uppercase">Status</label>
                  <select name="status" className="form-select admin-form-control bg-light" value={formData.status} onChange={handleChange}>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
              </div>
              <div className="mt-4 pt-4 border-top text-end">
                <button type="button" onClick={cancelEdit} className="btn btn-light me-3 fw-medium border px-4 py-2">Cancel</button>
                <button type="submit" className="btn admin-btn-primary px-4 py-2" disabled={submitting}>
                  {submitting ? 'Saving...' : (editId ? 'Update Category' : 'Save Category')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="admin-card shadow-sm">
        <div className="admin-table-wrapper">
          {loading ? (
            <div className="text-center p-5"><div className="spinner-border text-success"></div></div>
          ) : categories.length === 0 ? (
            <div className="text-center p-5 text-muted">No categories found.</div>
          ) : (
            <table className="table admin-table mb-0">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Icon</th>
                  <th>Type</th>
                  <th>Status</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {categories.map(cat => (
                  <tr key={cat._id}>
                    <td><strong className="text-dark fs-6">{cat.name}</strong><br/><small className="text-muted">{cat.slug}</small></td>
                    <td>
                      <div className="d-flex align-items-center">
                        <div className="bg-light rounded p-2 me-2">
                          <i className={`mdi ${cat.icon} fs-4 text-primary`}></i>
                        </div>
                        <code className="text-muted small">{cat.icon}</code>
                      </div>
                    </td>
                    <td>
                      <span className="badge bg-info bg-opacity-10 text-info border border-info px-3 py-1 rounded-pill">{cat.type.toUpperCase()}</span>
                    </td>
                    <td>
                      <span className={`badge bg-${cat.status === 'active' ? 'success' : 'secondary'} px-3 py-1 rounded-pill`}>
                        {cat.status}
                      </span>
                    </td>
                    <td className="text-end">
                      <button onClick={() => handleEdit(cat)} className="btn btn-sm btn-light text-primary me-2 border shadow-sm rounded-3"><i className="mdi mdi-pencil fs-6"></i></button>
                      <button onClick={() => handleDelete(cat._id)} className="btn btn-sm btn-light text-danger border shadow-sm rounded-3"><i className="mdi mdi-delete fs-6"></i></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminCategoriesPage;
