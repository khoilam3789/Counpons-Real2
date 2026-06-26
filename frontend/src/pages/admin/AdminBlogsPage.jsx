import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../utils/api';

const AdminBlogsPage = () => {
  const [blogs, setBlogs] = useState([]);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);

  const fetchBlogs = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/admin/blogs?page=${page}&limit=10`);
      setBlogs(res.data?.items || []);
      setPagination(res.data?.pagination || {});
    } catch (error) {
      console.error("Failed to fetch blogs", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBlogs();
  }, [page]);

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this post?")) {
      try {
        await api.delete(`/admin/blogs/${id}`);
        fetchBlogs();
      } catch (error) {
        alert("Failed to delete post.");
      }
    }
  };

  const handleTogglePublish = async (id, currentStatus) => {
    try {
      if (currentStatus === 'published') {
        await api.patch(`/admin/blogs/${id}/unpublish`);
      } else {
        await api.patch(`/admin/blogs/${id}/publish`);
      }
      fetchBlogs();
    } catch (error) {
      alert("Failed to update status");
    }
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h4 className="m-0 fw-bold text-dark">Manage Blog Posts</h4>
        <Link to="/admin/blogs/new" className="btn btn-success fw-bold rounded-3 px-4 shadow-sm">
          <i className="mdi mdi-plus me-1"></i> Add Post
        </Link>
      </div>

      <div className="admin-card mb-4 shadow-sm">
        <div className="admin-table-wrapper">
          {loading ? (
            <div className="text-center p-5"><div className="spinner-border text-success"></div></div>
          ) : blogs.length === 0 ? (
            <div className="text-center p-5 text-muted">No blog posts found.</div>
          ) : (
            <table className="table admin-table mb-0">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Author</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {blogs.map(blog => (
                  <tr key={blog._id}>
                    <td>
                      <p className="mb-0 fw-bold text-dark">{blog.title}</p>
                      <small className="text-muted">{blog.slug}</small>
                    </td>
                    <td><span className="fw-medium">{blog.author?.name || 'Unknown'}</span></td>
                    <td>
                      <span className={`badge bg-${blog.status === 'published' ? 'success' : 'warning'} px-3 py-1 rounded-pill shadow-sm`}>
                        {blog.status}
                      </span>
                    </td>
                    <td>
                      <span className="text-muted small fw-medium">
                        {new Date(blog.createdAt).toLocaleDateString()}
                      </span>
                    </td>
                    <td className="text-end">
                      <button 
                        onClick={() => handleTogglePublish(blog._id, blog.status)} 
                        className={`btn btn-sm me-2 fw-medium ${blog.status === 'published' ? 'btn-outline-warning' : 'btn-outline-success'} shadow-sm`}
                      >
                        {blog.status === 'published' ? 'Unpublish' : 'Publish'}
                      </button>
                      <Link to={`/admin/blogs/edit/${blog._id}`} className="btn btn-sm btn-light text-primary me-2 shadow-sm rounded-3">
                        <i className="mdi mdi-pencil fs-6"></i>
                      </Link>
                      <button onClick={() => handleDelete(blog._id)} className="btn btn-sm btn-light text-danger shadow-sm rounded-3">
                        <i className="mdi mdi-delete fs-6"></i>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
        
        {pagination.totalPages > 1 && (
          <div className="p-3 border-top d-flex justify-content-between align-items-center bg-light rounded-bottom-3">
            <span className="text-muted small fw-medium">
              Page {pagination.page} of {pagination.totalPages}
            </span>
            <div className="btn-group shadow-sm">
              <button className="btn btn-sm btn-white border bg-white" disabled={page === 1} onClick={() => setPage(p => p - 1)}>Prev</button>
              <button className="btn btn-sm btn-white border bg-white" disabled={page === pagination.totalPages} onClick={() => setPage(p => p + 1)}>Next</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminBlogsPage;
