import { useState, useEffect } from 'react';
import { api } from '../../utils/api';

const AdminTagsPage = () => {
  const [tags, setTags] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    status: 'active'
  });
  const [editId, setEditId] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const fetchTags = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/tags?limit=500');
      setTags(res.data?.items || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTags();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleEdit = (tag) => {
    setFormData({
      name: tag.name,
      description: tag.description || '',
      status: tag.status
    });
    setEditId(tag._id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Delete this tag?")) {
      try {
        await api.delete(`/admin/tags/${id}`);
        fetchTags();
      } catch (err) {
        alert("Failed to delete tag.");
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (editId) {
        await api.put(`/admin/tags/${editId}`, formData);
      } else {
        await api.post('/admin/tags', formData);
      }
      setShowForm(false);
      setEditId(null);
      setFormData({ name: '', description: '', status: 'active' });
      fetchTags();
    } catch (err) {
      alert(err.message || "Failed to save tag");
    } finally {
      setSubmitting(false);
    }
  };

  const cancelEdit = () => {
    setShowForm(false);
    setEditId(null);
    setFormData({ name: '', description: '', status: 'active' });
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h4 className="m-0 fw-bold text-dark">Manage Tags</h4>
        {!showForm && (
          <button onClick={() => setShowForm(true)} className="btn btn-success fw-bold rounded-3 px-4 shadow-sm">
            <i className="mdi mdi-plus me-1"></i> Add Tag
          </button>
        )}
      </div>

      {showForm && (
        <div className="admin-card mb-4 shadow-lg border-success border-top border-4">
          <div className="p-4 border-bottom bg-light">
            <h5 className="fw-bold m-0 text-success">{editId ? 'Edit Tag' : 'Create New Tag'}</h5>
          </div>
          <div className="p-4 bg-white">
            <form onSubmit={handleSubmit}>
              <div className="row g-4">
                <div className="col-md-6">
                  <label className="form-label small fw-bold text-muted text-uppercase">Tag Name *</label>
                  <input type="text" name="name" className="form-control admin-form-control bg-light" value={formData.name} onChange={handleChange} required />
                </div>
                <div className="col-md-3">
                  <label className="form-label small fw-bold text-muted text-uppercase">Status</label>
                  <select name="status" className="form-select admin-form-control bg-light" value={formData.status} onChange={handleChange}>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
                <div className="col-12">
                  <label className="form-label small fw-bold text-muted text-uppercase">Description</label>
                  <textarea name="description" className="form-control admin-form-control bg-light" rows="3" value={formData.description} onChange={handleChange}></textarea>
                </div>
              </div>
              <div className="mt-4 pt-4 border-top text-end">
                <button type="button" onClick={cancelEdit} className="btn btn-light me-3 fw-medium border px-4 py-2">Cancel</button>
                <button type="submit" className="btn admin-btn-primary px-4 py-2" disabled={submitting}>
                  {submitting ? 'Saving...' : (editId ? 'Update Tag' : 'Save Tag')}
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
          ) : tags.length === 0 ? (
            <div className="text-center p-5 text-muted">No tags found.</div>
          ) : (
            <table className="table admin-table mb-0">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Slug</th>
                  <th>Description</th>
                  <th>Status</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {tags.map(tag => (
                  <tr key={tag._id}>
                    <td><strong className="text-dark fs-6">{tag.name}</strong></td>
                    <td><code className="text-muted small">{tag.slug}</code></td>
                    <td><span className="text-muted small">{tag.description || 'No description'}</span></td>
                    <td>
                      <span className={`badge bg-${tag.status === 'active' ? 'success' : 'secondary'} px-3 py-1 rounded-pill`}>
                        {tag.status}
                      </span>
                    </td>
                    <td className="text-end">
                      <button onClick={() => handleEdit(tag)} className="btn btn-sm btn-light text-primary me-2 border shadow-sm rounded-3"><i className="mdi mdi-pencil fs-6"></i></button>
                      <button onClick={() => handleDelete(tag._id)} className="btn btn-sm btn-light text-danger border shadow-sm rounded-3"><i className="mdi mdi-delete fs-6"></i></button>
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

export default AdminTagsPage;
