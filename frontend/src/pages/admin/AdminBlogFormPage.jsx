import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import ReactQuill from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';
import { api } from '../../utils/api';

const AdminBlogFormPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditMode = !!id;

  const [formData, setFormData] = useState({
    title: '',
    excerpt: '',
    content: '',
    category: '',
    status: 'draft',
    thumbnail: '',
    seoTitle: '',
    seoDescription: ''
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
          const res = await api.get(`/admin/blogs/${id}`);
          const blog = res.data;
          setFormData({
            ...blog,
            category: blog.category ? (typeof blog.category === 'object' ? blog.category._id : blog.category) : ''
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
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleContentChange = (content) => {
    setFormData(prev => ({ ...prev, content }));
  };

  const handleThumbnailUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const uploadData = new FormData();
    uploadData.append('image', file);

    setUploading(true);
    try {
      const res = await api.post('/admin/uploads/image', uploadData, true);
      if (res.success && res.data && res.data.url) {
        setFormData(prev => ({ ...prev, thumbnail: res.data.url }));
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
        await api.put(`/admin/blogs/${id}`, formData);
      } else {
        await api.post('/admin/blogs', formData);
      }
      navigate('/admin/blogs');
    } catch (err) {
      console.error(err);
      alert(err.message || 'Error saving blog post');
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
        <h4 className="m-0 fw-bold text-dark">{isEditMode ? 'Edit Blog Post' : 'Create New Post'}</h4>
        <Link to="/admin/blogs" className="btn btn-outline-secondary rounded-3 fw-medium">
          <i className="mdi mdi-arrow-left me-1"></i> Back to Blogs
        </Link>
      </div>

      <div className="admin-card">
        <div className="p-4 p-md-5">
          <form onSubmit={handleSubmit}>
            <div className="row g-5">
              <div className="col-lg-8">
                <h6 className="fw-bold mb-4 text-success border-bottom pb-2">Content Details</h6>
                
                <div className="mb-4">
                  <label className="form-label fw-semibold small text-muted text-uppercase">Title *</label>
                  <input type="text" name="title" className="form-control admin-form-control" value={formData.title} onChange={handleChange} required placeholder="e.g. 10 Best Electric Bikes of 2026" />
                </div>
                
                <div className="mb-4">
                  <label className="form-label fw-semibold small text-muted text-uppercase">Excerpt</label>
                  <textarea name="excerpt" className="form-control admin-form-control" rows="3" value={formData.excerpt} onChange={handleChange} placeholder="A short description of the post..."></textarea>
                </div>

                <div className="mb-4">
                  <label className="form-label fw-semibold small text-muted text-uppercase">Content *</label>
                  <div className="bg-white">
                    <ReactQuill 
                      theme="snow" 
                      value={formData.content} 
                      onChange={handleContentChange} 
                      style={{ height: '300px', marginBottom: '50px' }}
                    />
                  </div>
                </div>

                <h6 className="fw-bold mb-4 mt-5 text-success border-bottom pb-2">SEO Settings</h6>
                <div className="row g-4">
                  <div className="col-md-12">
                    <label className="form-label fw-semibold small text-muted text-uppercase">SEO Title</label>
                    <input type="text" name="seoTitle" className="form-control admin-form-control" value={formData.seoTitle} onChange={handleChange} />
                  </div>
                  <div className="col-md-12">
                    <label className="form-label fw-semibold small text-muted text-uppercase">SEO Description</label>
                    <textarea name="seoDescription" className="form-control admin-form-control" rows="3" value={formData.seoDescription} onChange={handleChange}></textarea>
                  </div>
                </div>
              </div>

              <div className="col-lg-4">
                <div className="bg-light p-4 rounded-4 border border-light-subtle h-100 shadow-sm">
                  <h6 className="fw-bold mb-4 text-dark border-bottom pb-2">Settings & Media</h6>
                  
                  <div className="mb-4">
                    <label className="form-label fw-semibold small text-muted text-uppercase">Status</label>
                    <select name="status" className="form-select admin-form-control bg-white" value={formData.status} onChange={handleChange}>
                      <option value="draft">Draft</option>
                      <option value="published">Published</option>
                      <option value="archived">Archived</option>
                    </select>
                  </div>

                  <div className="mb-4">
                    <label className="form-label fw-semibold small text-muted text-uppercase">Category</label>
                    <select name="category" className="form-select admin-form-control bg-white" value={formData.category} onChange={handleChange}>
                      <option value="">Select a category</option>
                      {allCategories.map(c => (
                        <option key={c._id} value={c._id}>{c.name}</option>
                      ))}
                    </select>
                  </div>

                  <div className="mb-3">
                    <label className="form-label fw-semibold small text-muted text-uppercase">Thumbnail Image</label>
                    <div className="d-flex flex-column align-items-center bg-white border rounded-3 p-4 mb-3 text-center shadow-sm">
                      {formData.thumbnail ? (
                        <img src={formData.thumbnail} alt="Preview" style={{ maxWidth: '100%', maxHeight: '180px', objectFit: 'cover' }} />
                      ) : (
                        <div className="text-muted"><i className="mdi mdi-image-plus fs-1 text-light-subtle"></i><br/><small>No thumbnail uploaded</small></div>
                      )}
                    </div>
                    <div className="mb-2">
                      <input 
                        type="file" 
                        accept="image/*" 
                        className="form-control form-control-sm" 
                        onChange={handleThumbnailUpload} 
                        disabled={uploading} 
                      />
                      {uploading && <div className="form-text text-success small mt-1"><i className="mdi mdi-loading mdi-spin me-1"></i>Uploading to Cloudinary...</div>}
                    </div>
                    <input type="url" name="thumbnail" className="form-control form-control-sm border-secondary-subtle" value={formData.thumbnail} onChange={handleChange} placeholder="Or paste https://example.com/image.jpg" />
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-5 pt-4 border-top text-end">
              <Link to="/admin/blogs" className="btn btn-light border me-3 fw-bold rounded-3 px-4 py-2 text-secondary hover-bg-light">Cancel</Link>
              <button type="submit" className="btn admin-btn-primary px-5 py-2 fs-6 shadow" disabled={loading}>
                {loading ? <i className="mdi mdi-loading mdi-spin me-2"></i> : <i className="mdi mdi-content-save me-2"></i>}
                {isEditMode ? 'Update Post' : 'Publish Post'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AdminBlogFormPage;
