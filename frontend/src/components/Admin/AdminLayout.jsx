import { Outlet, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './AdminLayout.css';

const AdminLayout = () => {
  const { user, logout } = useAuth();
  const location = useLocation();

  const navItems = [
    { name: 'Dashboard', path: '/admin', icon: 'mdi-view-dashboard' },
    { name: 'Stores', path: '/admin/stores', icon: 'mdi-storefront' },
    { name: 'Coupons', path: '/admin/coupons', icon: 'mdi-ticket-percent' },
    { name: 'Store Categories', path: '/admin/categories', icon: 'mdi-tag-multiple' },
    { name: 'Event Sales', path: '/admin/events', icon: 'mdi-gift-outline' },
    { name: 'Blogs', path: '/admin/blogs', icon: 'mdi-post' },
    { name: 'Blog Categories', path: '/admin/blog-categories', icon: 'mdi-file-tree' },
    { name: 'Tags', path: '/admin/tags', icon: 'mdi-tag-outline' },
    { name: 'Settings', path: '/admin/settings', icon: 'mdi-cog' },
  ];

  return (
    <div className="admin-layout">
      {/* Sidebar */}
      <aside className="admin-sidebar shadow">
        <div className="admin-sidebar-header">
          <Link to="/admin" className="text-decoration-none">
            <h4 className="m-0 text-success fw-bold d-flex align-items-center">
              <i className="mdi mdi-shield-crown me-2 fs-3"></i> Admin Panel
            </h4>
          </Link>
        </div>
        <div className="admin-sidebar-nav mt-4">
          <ul className="nav flex-column">
            {navItems.map((item) => (
              <li className="nav-item" key={item.path}>
                <Link
                  to={item.path}
                  className={`nav-link admin-nav-link ${
                    location.pathname === item.path || (item.path !== '/admin' && location.pathname.startsWith(item.path))
                      ? 'active'
                      : ''
                  }`}
                >
                  <i className={`mdi ${item.icon} me-3`}></i>
                  {item.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="admin-sidebar-footer">
          <Link to="/" className="btn btn-outline-success w-100 text-start rounded-pill">
            <i className="mdi mdi-arrow-left me-2"></i>Back to Store
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <main className="admin-main">
        {/* Topbar */}
        <header className="admin-topbar shadow-sm">
          <div className="d-flex justify-content-between align-items-center w-100 px-4">
            <h5 className="m-0 text-dark fw-semibold">
              {navItems.find(i => location.pathname === i.path || (i.path !== '/admin' && location.pathname.startsWith(i.path)))?.name || 'Dashboard'}
            </h5>
            <div className="d-flex align-items-center">
              <span className="me-4 fw-medium text-secondary d-flex align-items-center">
                <i className="mdi mdi-account-circle fs-3 me-2 text-success"></i>
                {user?.name || 'Admin'}
              </span>
              <button onClick={logout} className="btn btn-danger btn-sm px-4 py-2 rounded-pill fw-bold shadow-sm">
                <i className="mdi mdi-logout me-2"></i>Logout
              </button>
            </div>
          </div>
        </header>

        {/* Content Wrapper */}
        <div className="admin-content-wrapper p-4">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default AdminLayout;
