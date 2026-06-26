import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../utils/api';

const AdminStoresPage = () => {
  const [stores, setStores] = useState([]);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');

  const fetchStores = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/admin/stores?page=${page}&limit=10${search ? `&keyword=${search}` : ''}`);
      setStores(res.data?.items || []);
      setPagination(res.data?.pagination || {});
    } catch (error) {
      console.error("Failed to fetch stores", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStores();
  }, [page]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    fetchStores();
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this store?")) {
      try {
        await api.delete(`/admin/stores/${id}`);
        fetchStores();
      } catch (error) {
        alert("Failed to delete store.");
      }
    }
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h4 className="m-0 fw-bold text-dark">Manage Stores</h4>
        <Link to="/admin/stores/new" className="btn admin-btn-primary">
          <i className="mdi mdi-plus me-1"></i> Add Store
        </Link>
      </div>

      <div className="admin-card mb-4">
        <div className="p-4 border-bottom">
          <form onSubmit={handleSearch} className="d-flex gap-2" style={{ maxWidth: '400px' }}>
            <div className="input-group">
              <span className="input-group-text bg-white border-end-0">
                <i className="mdi mdi-magnify text-muted"></i>
              </span>
              <input 
                type="text" 
                className="form-control border-start-0 ps-0 admin-form-control" 
                placeholder="Search stores..." 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-secondary px-4 fw-medium rounded-3">Search</button>
          </form>
        </div>

        <div className="admin-table-wrapper">
          {loading ? (
            <div className="text-center p-5"><div className="spinner-border text-success"></div></div>
          ) : stores.length === 0 ? (
            <div className="text-center p-5 text-muted">No stores found.</div>
          ) : (
            <table className="table admin-table mb-0">
              <thead>
                <tr>
                  <th>Store</th>
                  <th>Status</th>
                  <th>Popular</th>
                  <th>Created At</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {stores.map(store => (
                  <tr key={store._id}>
                    <td>
                      <div className="d-flex align-items-center">
                        <div className="bg-white rounded p-1 me-3 border" style={{ width: '56px', height: '56px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          {store.logo ? (
                            <img src={store.logo} alt={store.name} style={{ maxWidth: '100%', maxHeight: '100%' }} />
                          ) : (
                            <i className="mdi mdi-storefront text-muted fs-3"></i>
                          )}
                        </div>
                        <div>
                          <p className="mb-0 fw-bold text-dark">{store.name}</p>
                          <small className="text-muted">{store.websiteUrl || 'No website'}</small>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className={`badge bg-${store.status === 'active' ? 'success' : 'secondary'} bg-opacity-10 text-${store.status === 'active' ? 'success' : 'secondary'} border border-${store.status === 'active' ? 'success' : 'secondary'} px-2 py-1`}>
                        {store.status}
                      </span>
                    </td>
                    <td>
                      {store.isPopular ? (
                        <i className="mdi mdi-star text-warning fs-5"></i>
                      ) : (
                        <i className="mdi mdi-star-outline text-muted fs-5"></i>
                      )}
                    </td>
                    <td>
                      <span className="text-muted small fw-medium">
                        {new Date(store.createdAt).toLocaleDateString()}
                      </span>
                    </td>
                    <td className="text-end">
                      <a href={`/store/${store.slug}`} target="_blank" rel="noopener noreferrer" className="btn btn-sm btn-light text-success me-2 shadow-sm rounded-3" title="View Store">
                        <i className="mdi mdi-eye fs-6"></i>
                      </a>
                      <Link to={`/admin/stores/edit/${store._id}`} className="btn btn-sm btn-light text-primary me-2 shadow-sm rounded-3" title="Edit Store">
                        <i className="mdi mdi-pencil fs-6"></i>
                      </Link>
                      <button onClick={() => handleDelete(store._id)} className="btn btn-sm btn-light text-danger shadow-sm rounded-3" title="Delete Store">
                        <i className="mdi mdi-delete fs-6"></i>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
        
        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="p-3 border-top d-flex justify-content-between align-items-center bg-light">
            <span className="text-muted small fw-medium">
              Showing page {pagination.page} of {pagination.totalPages} (Total: {pagination.total})
            </span>
            <div className="btn-group shadow-sm">
              <button 
                className="btn btn-sm btn-white border" 
                disabled={page === 1}
                onClick={() => setPage(p => p - 1)}
              >
                Previous
              </button>
              <button 
                className="btn btn-sm btn-white border" 
                disabled={page === pagination.totalPages}
                onClick={() => setPage(p => p + 1)}
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminStoresPage;
