import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../utils/api';
import './CategoryDetailPage.css';

const CategoryDetailPage = () => {
  const { slug } = useParams();
  const [isExpanded, setIsExpanded] = useState(false);
  const [category, setCategory] = useState(null);
  const [stores, setStores] = useState([]);
  const [relatedCategories, setRelatedCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch data
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [catRes, storeRes, relCatRes] = await Promise.all([
          api.get(`/categories/${slug}`),
          api.get(`/categories/${slug}/stores`),
          api.get('/categories?limit=5')
        ]);
        setCategory(catRes.data);
        setStores(storeRes.data?.items || []);
        setRelatedCategories(relCatRes.data?.filter(c => c.slug !== slug) || []);
      } catch (error) {
        console.error("Failed to fetch category details", error);
        setCategory(null);
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
    window.scrollTo(0, 0);
    setIsExpanded(false);
  }, [slug]);

  if (loading) {
    return (
      <div className="container py-5 text-center my-5" style={{ minHeight: '60vh' }}>
        <div className="spinner-border text-success mt-5"></div>
      </div>
    );
  }

  if (!category) {
    return (
      <div className="container py-5 text-center my-5">
        <h2 className="fw-bold text-danger">Category Not Found</h2>
        <p className="text-muted">The category you are looking for does not exist or has not been cloned yet.</p>
        <Link to="/categories" className="btn btn-success mt-3 px-4 py-2">
          Back to All Categories
        </Link>
      </div>
    );
  }

  const { name, description } = category;

  return (
    <div className="category-detail-page animate-fade-in py-4 bg-light">
      <div className="container">
        
        {/* Breadcrumb */}
        <nav aria-label="breadcrumb" className="mb-4">
          <ol className="breadcrumb bg-transparent p-0 m-0">
            <li className="breadcrumb-item">
              <Link to="/" className="text-decoration-none text-muted">Home</Link>
            </li>
            <li className="breadcrumb-item">
              <Link to="/categories" className="text-decoration-none text-muted">Categories</Link>
            </li>
            <li className="breadcrumb-item active text-success fw-semibold" aria-current="page">
              {name} Stores
            </li>
          </ol>
        </nav>

        {/* Category Header */}
        <div className="category-header bg-white rounded shadow-sm p-4 mb-4 border-start border-success border-4">
          <h1 className="fw-bold text-dark mb-3">{name} Stores Coupons</h1>
          {description && (
            <div className="description-container position-relative">
              <div className={`description-content text-muted lh-base ${isExpanded ? 'expanded' : 'collapsed'}`}>
                {description.split('\n\n').map((paragraph, index) => (
                  <p key={index} className={index === 0 ? 'mb-0' : 'mt-2 mb-0'}>
                    {paragraph}
                  </p>
                ))}
              </div>
              <button 
                className="btn btn-link text-success p-0 mt-2 fw-semibold text-decoration-none d-flex align-items-center gap-1"
                onClick={() => setIsExpanded(!isExpanded)}
              >
                {isExpanded ? (
                  <>
                    Show Less <i className="mdi mdi-chevron-up"></i>
                  </>
                ) : (
                  <>
                    Read More <i className="mdi mdi-chevron-down"></i>
                  </>
                )}
              </button>
            </div>
          )}
        </div>

        {/* Main Content & Sidebar Grid */}
        <div className="row g-4">
          
          {/* Stores List (Left Column) */}
          <div className="col-12 col-lg-9">
            <div className="row row-cols-1 row-cols-md-2 g-3">
              {stores.map((store, index) => (
                <div key={store.slug || index} className="col">
                  <div className="card h-100 border-0 shadow-sm store-card">
                    <div className="card-body p-3">
                      <div className="row align-items-center g-3">
                        {/* Store Logo */}
                        <div className="col-3 col-sm-3">
                          <div className="logo-wrapper border rounded p-1 bg-white d-flex align-items-center justify-content-center aspect-ratio-1">
                            <Link to={`/store/${store.slug}`} className="w-100 text-center">
                              {store.logo ? (
                                <img 
                                  src={store.logo} 
                                  alt={store.name} 
                                  className="img-fluid store-logo-img" 
                                  onError={(e) => {
                                    e.target.onerror = null;
                                    e.target.src = '/images/logo-couponreals-new.png'; // Fallback
                                  }}
                                />
                              ) : (
                                <span className="fw-bold text-success text-uppercase">
                                  {store.name.substring(0, 2)}
                                </span>
                              )}
                            </Link>
                          </div>
                        </div>

                        {/* Store Info */}
                        <div className="col-9 col-sm-9">
                          <div className="store-details">
                            <h2 className="store-title h5 mb-1 fw-bold text-truncate">
                              <Link to={`/store/${store.slug}`} className="text-dark text-decoration-none hover-green" title={`Go to ${store.name}`}>
                                {store.name}
                              </Link>
                            </h2>
                            <p className="store-desc text-muted mb-0 small text-clamp-2">
                              {store.description || `Get the latest coupon codes and discount deals for ${store.name} here.`}
                            </p>
                          </div>
                        </div>
                      </div>

                      <hr className="my-3 text-black-50 opacity-25" />

                      {/* Store Card Footer */}
                      <div className="row align-items-center px-1">
                        <div className="col-5">
                          <small className="text-muted d-flex align-items-center gap-1">
                            <i className="mdi mdi-ticket-percent-outline text-success"></i>
                            {store.totalCoupons || 'Coupons available'}
                          </small>
                        </div>
                        <div className="col-7 text-end">
                          <Link to={`/store/${store.slug}`} className="text-success text-decoration-none fw-semibold small hover-underline d-inline-block text-truncate w-100">
                            More {store.name} coupons &rarr;
                          </Link>
                        </div>
                      </div>

                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination placeholder matching original design */}
            {stores.length > 0 && (
              <div className="d-flex justify-content-center mt-5">
                <nav aria-label="Page navigation">
                  <ul className="pagination shadow-sm">
                    <li className="page-item disabled">
                      <span className="page-link border-0 text-muted bg-white px-3 py-2">&lt; Previous</span>
                    </li>
                    <li className="page-item active">
                      <span className="page-link border-0 bg-success text-white px-3 py-2">1</span>
                    </li>
                    <li className="page-item disabled">
                      <span className="page-link border-0 text-muted bg-white px-3 py-2">Next &gt;</span>
                    </li>
                  </ul>
                </nav>
              </div>
            )}
          </div>

          {/* Related Categories Sidebar (Right Column) */}
          <div className="col-12 col-lg-3">
            <div className="sidebar-widget bg-white rounded shadow-sm p-4 sticky-top" style={{ top: '90px', zIndex: 10 }}>
              <h4 className="fw-bold mb-3 border-bottom pb-2 text-dark d-flex align-items-center gap-2" style={{ fontSize: '1.1rem' }}>
                <i className="mdi mdi-link-variant text-success"></i> Related Categories
              </h4>
              <ul className="list-unstyled mb-0 related-categories-list">
                {relatedCategories && relatedCategories.length > 0 ? (
                  relatedCategories.map((relCat) => (
                    <li key={relCat.slug} className="mb-2">
                      <Link 
                        to={`/categories/${relCat.slug}`} 
                        className="d-flex align-items-center justify-content-between p-2 rounded text-decoration-none text-secondary hover-bg-light-green transition-all"
                      >
                        <span className="small fw-medium text-truncate">{relCat.name}</span>
                        <i className="mdi mdi-chevron-right text-muted small-chevron"></i>
                      </Link>
                    </li>
                  ))
                ) : (
                  <p className="text-muted small mb-0">No related categories found.</p>
                )}
              </ul>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};

export default CategoryDetailPage;
