import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../utils/api';

const AdminCouponsPage = () => {
  const [coupons, setCoupons] = useState([]);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');

  const fetchCoupons = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/admin/coupons?page=${page}&limit=10${search ? `&keyword=${search}` : ''}`);
      setCoupons(res.data?.items || []);
      setPagination(res.data?.pagination || {});
    } catch (error) {
      console.error("Failed to fetch coupons", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCoupons();
  }, [page]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    fetchCoupons();
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this coupon?")) {
      try {
        await api.delete(`/admin/coupons/${id}`);
        fetchCoupons();
      } catch (error) {
        alert("Failed to delete coupon.");
      }
    }
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h4 className="m-0 fw-bold text-dark">Manage Coupons</h4>
        <Link to="/admin/coupons/new" className="btn btn-success fw-bold rounded-3 px-4 shadow-sm">
          <i className="mdi mdi-plus me-1"></i> Add Coupon
        </Link>
      </div>

      <div className="admin-card mb-4">
        <div className="p-4 border-bottom bg-white rounded-top-3">
          <form onSubmit={handleSearch} className="d-flex gap-2" style={{ maxWidth: '400px' }}>
            <div className="input-group shadow-sm rounded-3 overflow-hidden">
              <span className="input-group-text bg-light border-end-0 text-muted">
                <i className="mdi mdi-magnify"></i>
              </span>
              <input 
                type="text" 
                className="form-control border-start-0 ps-0 bg-light admin-form-control" 
                placeholder="Search by title..." 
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
          ) : coupons.length === 0 ? (
            <div className="text-center p-5 text-muted">No coupons found.</div>
          ) : (
            <table className="table admin-table mb-0">
              <thead>
                <tr>
                  <th>Coupon Title & Store</th>
                  <th>Discount</th>
                  <th>Code/Type</th>
                  <th>Status</th>
                  <th>Expiry Date</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {coupons.map(coupon => (
                  <tr key={coupon._id}>
                    <td>
                      <div>
                        <p className="mb-1 fw-bold text-dark">{coupon.title}</p>
                        <small className="text-primary fw-semibold"><i className="mdi mdi-storefront-outline me-1"></i>{coupon.store?.name || 'Unknown Store'}</small>
                      </div>
                    </td>
                    <td>
                      <span className="badge bg-warning text-dark px-3 py-2 fs-6 rounded-pill border border-warning shadow-sm">{coupon.discount}</span>
                    </td>
                    <td>
                      {coupon.isCode ? (
                        <span className="badge border border-primary text-primary px-3 py-1 rounded bg-light font-monospace fs-6 shadow-sm">{coupon.code}</span>
                      ) : (
                        <span className="badge bg-secondary bg-opacity-10 text-secondary border border-secondary px-2 py-1 rounded">Deal Link</span>
                      )}
                    </td>
                    <td>
                      <span className={`badge bg-${coupon.status === 'active' ? 'success' : coupon.status === 'expired' ? 'danger' : 'secondary'} bg-opacity-10 text-${coupon.status === 'active' ? 'success' : coupon.status === 'expired' ? 'danger' : 'secondary'} border border-${coupon.status === 'active' ? 'success' : coupon.status === 'expired' ? 'danger' : 'secondary'} px-3 py-1 rounded-pill`}>
                        {coupon.status.toUpperCase()}
                      </span>
                    </td>
                    <td>
                      {coupon.expiryDate ? (
                        <span className={`text-muted small fw-medium ${new Date(coupon.expiryDate) < new Date() ? 'text-danger' : ''}`}>
                          <i className="mdi mdi-calendar-clock me-1"></i>
                          {new Date(coupon.expiryDate).toLocaleDateString()}
                        </span>
                      ) : (
                        <span className="text-muted small">No Expiry</span>
                      )}
                    </td>
                    <td className="text-end">
                      <Link to={`/admin/coupons/edit/${coupon._id}`} className="btn btn-sm btn-light text-primary me-2 shadow-sm rounded-3">
                        <i className="mdi mdi-pencil fs-6"></i>
                      </Link>
                      <button onClick={() => handleDelete(coupon._id)} className="btn btn-sm btn-light text-danger shadow-sm rounded-3">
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
          <div className="p-3 border-top d-flex justify-content-between align-items-center bg-light rounded-bottom-3">
            <span className="text-muted small fw-medium">
              Showing page {pagination.page} of {pagination.totalPages}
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

export default AdminCouponsPage;
