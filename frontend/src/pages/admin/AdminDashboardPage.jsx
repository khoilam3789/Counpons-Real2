import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../utils/api';

const AdminDashboardPage = () => {
  const [stats, setStats] = useState({
    stores: 0,
    coupons: 0,
    categories: 0,
    blogs: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [storesRes, couponsRes, categoriesRes, blogsRes] = await Promise.all([
          api.get('/admin/stores?limit=1').catch(() => ({ data: { pagination: { total: 0 } } })),
          api.get('/admin/coupons?limit=1').catch(() => ({ data: { pagination: { total: 0 } } })),
          api.get('/admin/categories?limit=1').catch(() => ({ data: { pagination: { total: 0 } } })),
          api.get('/admin/blogs?limit=1').catch(() => ({ data: { pagination: { total: 0 } } }))
        ]);
        
        setStats({
          stores: storesRes.data?.pagination?.total || 0,
          coupons: couponsRes.data?.pagination?.total || 0,
          categories: categoriesRes.data?.pagination?.total || 0,
          blogs: blogsRes.data?.pagination?.total || 0,
        });
      } catch (error) {
        console.error("Failed to fetch stats", error);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const statCards = [
    { title: 'Total Stores', value: stats.stores, icon: 'mdi-storefront', color: 'primary', path: '/admin/stores' },
    { title: 'Total Coupons', value: stats.coupons, icon: 'mdi-ticket-percent', color: 'success', path: '/admin/coupons' },
    { title: 'Total Categories', value: stats.categories, icon: 'mdi-tag-multiple', color: 'info', path: '/admin/categories' },
    { title: 'Total Blogs', value: stats.blogs, icon: 'mdi-post', color: 'warning', path: '/admin/blogs' },
  ];

  if (loading) return (
    <div className="d-flex justify-content-center align-items-center" style={{ height: '50vh' }}>
      <div className="spinner-border text-success" role="status"></div>
    </div>
  );

  return (
    <div>
      <h4 className="mb-4 text-dark fw-bold">Dashboard Overview</h4>
      
      <div className="row g-4 mb-5">
        {statCards.map((card, idx) => (
          <div className="col-12 col-sm-6 col-xl-3" key={idx}>
            <div className="admin-card h-100 p-4">
              <div className="d-flex justify-content-between align-items-start">
                <div>
                  <p className="text-muted fw-medium mb-1 text-uppercase" style={{ fontSize: '0.8rem', letterSpacing: '0.5px' }}>{card.title}</p>
                  <h2 className="fw-bold mb-0 text-dark">{card.value}</h2>
                </div>
                <div className={`bg-${card.color} bg-opacity-10 rounded-circle d-flex align-items-center justify-content-center`} style={{ width: '48px', height: '48px' }}>
                  <i className={`mdi ${card.icon} text-${card.color} fs-4`}></i>
                </div>
              </div>
              <div className="mt-4">
                <Link to={card.path} className="text-decoration-none fw-semibold text-primary d-inline-flex align-items-center" style={{ fontSize: '0.9rem' }}>
                  View Details <i className="mdi mdi-arrow-right ms-1"></i>
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="row">
        <div className="col-12">
          <div className="admin-card p-4">
            <h5 className="fw-bold mb-4">Quick Actions</h5>
            <div className="d-flex gap-3 flex-wrap">
              <Link to="/admin/stores/new" className="btn admin-btn-primary">
                <i className="mdi mdi-plus me-2"></i> Add New Store
              </Link>
              <Link to="/admin/coupons/new" className="btn btn-outline-success fw-bold px-4 py-2 rounded-3">
                <i className="mdi mdi-plus me-2"></i> Add New Coupon
              </Link>
              <Link to="/admin/categories" className="btn btn-outline-info fw-bold px-4 py-2 rounded-3 text-info border-info" style={{ backgroundColor: 'transparent' }} onMouseOver={e => {e.currentTarget.classList.add('text-white'); e.currentTarget.classList.add('bg-info')}} onMouseOut={e => {e.currentTarget.classList.remove('text-white'); e.currentTarget.classList.remove('bg-info')}}>
                <i className="mdi mdi-shape-plus me-2"></i> Manage Categories
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboardPage;
