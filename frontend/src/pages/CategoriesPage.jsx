import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../utils/api';
import './CategoriesPage.css';

const CategoriesPage = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCategories = async () => {
      setLoading(true);
      try {
        const res = await api.get('/categories');
        if (res?.success && Array.isArray(res.data)) {
          // Filter store and both type categories
          const filtered = res.data.filter(c => c.type === 'store' || c.type === 'both');
          setCategories(filtered);
        }
      } catch (err) {
        console.error('Failed to fetch categories:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchCategories();
  }, []);

  if (loading) {
    return (
      <div className="container py-5 text-center my-5" style={{ minHeight: '60vh' }}>
        <div className="spinner-border text-success mt-5"></div>
      </div>
    );
  }

  return (
    <div className="categories-page animate-fade-in">
      <div className="container">
        <div className="categories-header text-center pt-5 pb-4">
          <h1 className="fw-bold">All Categories</h1>
          <p className="text-muted mx-auto" style={{ maxWidth: '800px' }}>
            Choose your interested categories and stores, get the best coupons and promo codes, which can help you save money while shopping. Our professional editorial team will check and update coupon codes.
          </p>
        </div>
        
        <div className="categories-grid">
          {categories.map((cat, index) => (
            <Link 
              key={index} 
              to={`/coupons/${cat.slug}`} 
              className="category-badge animate-slide-up"
              style={{ animationDelay: `${index * 5}ms` }}
            >
              {cat.name}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CategoriesPage;
