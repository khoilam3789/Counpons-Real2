import { BrowserRouter as Router, Routes, Route, Outlet } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';

// Storefront Imports
import Navbar from './components/Navbar/Navbar';
import Footer from './components/Footer/Footer';
import HomePage from './pages/HomePage';
import CategoriesPage from './pages/CategoriesPage';
import ProductsPage from './pages/ProductsPage';
import SalesPage from './pages/SalesPage';
import BlogPage from './pages/BlogPage';
import CategoryDetailPage from './pages/CategoryDetailPage';
import StoreDetailPage from './pages/StoreDetailPage';
import BlogDetailPage from './pages/BlogDetailPage';
import StaticPage from './pages/StaticPage';

// Admin Imports
import AdminLayout from './components/Admin/AdminLayout';
import AdminProtectedRoute from './components/Admin/AdminProtectedRoute';
import AdminLoginPage from './pages/admin/AdminLoginPage';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminStoresPage from './pages/admin/AdminStoresPage';
import AdminStoreFormPage from './pages/admin/AdminStoreFormPage';
import AdminCouponsPage from './pages/admin/AdminCouponsPage';
import AdminCouponFormPage from './pages/admin/AdminCouponFormPage';
import AdminCategoriesPage from './pages/admin/AdminCategoriesPage';
import AdminBlogCategoriesPage from './pages/admin/AdminBlogCategoriesPage';
import AdminEventsPage from './pages/admin/AdminEventsPage';
import AdminBlogsPage from './pages/admin/AdminBlogsPage';
import AdminBlogFormPage from './pages/admin/AdminBlogFormPage';
import AdminSettingsPage from './pages/admin/AdminSettingsPage';
import AdminTagsPage from './pages/admin/AdminTagsPage';

const StorefrontLayout = () => (
  <div className="app-container">
    <Navbar />
    <main>
      <Outlet />
    </main>
    <Footer />
  </div>
);

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Admin Authentication */}
          <Route path="/admin/login" element={<AdminLoginPage />} />
          
          {/* Admin Protected Routes */}
          <Route path="/admin" element={<AdminProtectedRoute><AdminLayout /></AdminProtectedRoute>}>
            <Route index element={<AdminDashboardPage />} />
            <Route path="stores" element={<AdminStoresPage />} />
            <Route path="stores/new" element={<AdminStoreFormPage />} />
            <Route path="stores/edit/:id" element={<AdminStoreFormPage />} />
            <Route path="coupons" element={<AdminCouponsPage />} />
            <Route path="coupons/new" element={<AdminCouponFormPage />} />
            <Route path="coupons/edit/:id" element={<AdminCouponFormPage />} />
            <Route path="categories" element={<AdminCategoriesPage />} />
            <Route path="blog-categories" element={<AdminBlogCategoriesPage />} />
            <Route path="events" element={<AdminEventsPage />} />
            <Route path="tags" element={<AdminTagsPage />} />
            <Route path="blogs" element={<AdminBlogsPage />} />
            <Route path="blogs/new" element={<AdminBlogFormPage />} />
            <Route path="blogs/edit/:id" element={<AdminBlogFormPage />} />
            <Route path="settings" element={<AdminSettingsPage />} />
          </Route>

          {/* Storefront Routes */}
          <Route element={<StorefrontLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/categories" element={<CategoriesPage />} />
            <Route path="/categories/:slug" element={<CategoryDetailPage />} />
            <Route path="/coupons/:slug" element={<CategoryDetailPage />} />
            <Route path="/products" element={<ProductsPage />} />
            <Route path="/sales" element={<SalesPage />} />
            <Route path="/sales/:slug" element={<SalesPage />} />
            <Route path="/blog" element={<BlogPage />} />
            <Route path="/blog/:slug" element={<BlogDetailPage />} />
            <Route path="/store/:slug" element={<StoreDetailPage />} />
            <Route path="/about-us" element={<StaticPage type="about-us" />} />
            <Route path="/privacy-policy" element={<StaticPage type="privacy-policy" />} />
          </Route>
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
