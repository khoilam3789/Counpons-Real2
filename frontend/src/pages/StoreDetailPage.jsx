import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../utils/api';
import './StoreDetailPage.css';

const StoreDetailPage = () => {
  const { slug } = useParams();
  const [store, setStore] = useState(null);
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [selectedTab, setSelectedTab] = useState('all');
  const [isDescExpanded, setIsDescExpanded] = useState(false);
  
  // Modal state
  const [activeModalCoupon, setActiveModalCoupon] = useState(null);
  const [copied, setCopied] = useState(false);

  // Fetch store and coupons from API
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [storeRes, couponRes] = await Promise.all([
          api.get(`/stores/${slug}`),
          api.get(`/stores/${slug}/coupons`)
        ]);
        setStore(storeRes.data);
        setCoupons(couponRes.data || []);
      } catch (error) {
        console.error("Failed to fetch store details", error);
        setStore(null);
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
    window.scrollTo(0, 0);
    setSelectedTab('all');
    setIsDescExpanded(false);
    setActiveModalCoupon(null);
    setCopied(false);
  }, [slug]);

  if (loading) {
    return (
      <div className="container py-5 text-center my-5" style={{ minHeight: '60vh' }}>
        <div className="spinner-border text-success mt-5"></div>
      </div>
    );
  }

  if (!store) {
    return (
      <div className="container py-5 text-center my-5">
        <h2 className="fw-bold text-danger">Store Not Found</h2>
        <p className="text-muted">The store you are looking for does not exist or has not been cloned yet.</p>
        <Link to="/" className="btn btn-success mt-3 px-4 py-2">
          Back to Home
        </Link>
      </div>
    );
  }

  const {
    name,
    title,
    logo,
    ratingValue,
    ratingCount,
    description,
    relativeStores,
    howToApply,
    faqs
  } = store;
  
  // Create stats object from active coupons
  const stats = {
    codes: coupons.filter(c => c.isCode).length,
    deals: coupons.filter(c => !c.isCode).length,
    bestOffer: coupons.length > 0 ? (coupons.find(c => c.discount)?.discount || 'Sale') : 'Sale'
  };

  // Filter coupons based on selected tab
  const filteredCoupons = coupons.filter(coupon => {
    if (selectedTab === 'all') return true;
    if (selectedTab === 'verify') return coupon.verified;
    if (selectedTab === 'codes') return coupon.isCode;
    if (selectedTab === 'deals') return !coupon.isCode;
    return true;
  });

  const handleCouponAction = (coupon) => {
    if (coupon.isCode) {
      setActiveModalCoupon(coupon);
      setCopied(false);
      // Open affiliate url in new tab
      if (coupon.url) {
        window.open(coupon.url, '_blank', 'noopener,noreferrer');
      }
    } else {
      if (coupon.url) {
        window.open(coupon.url, '_blank', 'noopener,noreferrer');
      }
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
  };

  // Generate stars array based on rating value
  const renderStars = (rating) => {
    const stars = [];
    const floor = Math.floor(rating);
    const hasHalf = rating % 1 >= 0.5;

    for (let i = 1; i <= 5; i++) {
      if (i <= floor) {
        stars.push(<i key={i} className="mdi mdi-star text-warning"></i>);
      } else if (i === floor + 1 && hasHalf) {
        stars.push(<i key={i} className="mdi mdi-star-half-full text-warning"></i>);
      } else {
        stars.push(<i key={i} className="mdi mdi-star-outline text-muted"></i>);
      }
    }
    return stars;
  };

  return (
    <div className="store-detail-page py-4 bg-light">
      <div className="container">
        
        {/* Breadcrumb */}
        <nav aria-label="breadcrumb" className="mb-4">
          <ol className="breadcrumb bg-transparent p-0 m-0">
            <li className="breadcrumb-item">
              <Link to="/" className="text-decoration-none text-muted">Home</Link>
            </li>
            <li className="breadcrumb-item active text-success fw-semibold" aria-current="page">
              {name} Coupons
            </li>
          </ol>
        </nav>

        <div className="row g-4">
          
          {/* Left Column: Sidebar */}
          <div className="col-12 col-lg-3">
            <div className="sidebar-container d-flex flex-column gap-4">
              
              {/* Store Identity Card */}
              <div className="bg-white rounded shadow-sm p-4 text-center border border-light">
                <div className="store-logo-container mx-auto mb-3 border rounded p-2 bg-white d-flex align-items-center justify-content-center aspect-ratio-1 shadow-xs" style={{ maxWidth: '160px' }}>
                  <img 
                    src={logo || '/images/logo-couponreals-new.png'} 
                    alt={`${name} Logo`} 
                    className="img-fluid rounded store-logo-img"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = '/images/logo-couponreals-new.png';
                    }}
                  />
                </div>
                <h2 className="h4 fw-bold text-dark mb-2">{name}</h2>
                
                {/* Rating Display */}
                <div className="d-flex align-items-center justify-content-center gap-1 mb-3">
                  <div className="stars-wrapper fs-5">
                    {renderStars(ratingValue)}
                  </div>
                  <span className="fw-bold text-dark ms-1">{ratingValue}</span>
                  <span className="text-muted small">({ratingCount} votes)</span>
                </div>

                <a 
                  href={coupons[0]?.url || '#'}
                  target="_blank" 
                  rel="nofollow noopener noreferrer"
                  className="btn btn-success w-100 py-2 fw-semibold d-flex align-items-center justify-content-center gap-2 hover-scale"
                >
                  <i className="mdi mdi-open-in-new"></i> Visit Store
                </a>
              </div>

              {/* Statistics Card */}
              <div className="bg-white rounded shadow-sm p-4 border border-light">
                <h3 className="h6 fw-bold text-dark border-bottom pb-2 mb-3">Active Coupons Stats</h3>
                <table className="table table-borderless table-sm mb-0 small merchant-stats-table">
                  <tbody>
                    <tr>
                      <td className="text-muted">Coupon Codes</td>
                      <td className="text-end fw-bold text-dark">{stats?.codes || 0}</td>
                    </tr>
                    <tr>
                      <td className="text-muted">Product Deals</td>
                      <td className="text-end fw-bold text-dark">{stats?.deals || 0}</td>
                    </tr>
                    <tr>
                      <td className="text-muted">Best Offer</td>
                      <td className="text-end fw-bold text-success">{stats?.bestOffer || '30%'}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Relative Stores */}
              {relativeStores && relativeStores.length > 0 && (
                <div className="bg-white rounded shadow-sm p-4 border border-light">
                  <h3 className="h6 fw-bold text-dark border-bottom pb-2 mb-3">Relative Stores</h3>
                  <div className="d-flex flex-wrap gap-2 relative-stores-tags">
                    {relativeStores.map((item, idx) => {
                      return (
                        <Link 
                          key={idx} 
                          to={`/store/${item.slug}`} 
                          className="badge bg-light text-secondary border p-2 hover-bg-success text-decoration-none transition-all"
                        >
                          {item.name}
                        </Link>
                      );
                    })}
                  </div>
                </div>
              )}

            </div>
          </div>

          {/* Right Column: Main Content */}
          <div className="col-12 col-lg-9">
            <div className="main-content-container d-flex flex-column gap-4">
              
              {/* Store Intro */}
              <div className="bg-white rounded shadow-sm p-4 border-start border-success border-4">
                <h1 className="fw-bold text-dark mb-3" style={{ fontSize: '1.8rem' }}>{title}</h1>
                
                {description && (
                  <div className="store-description-block">
                    <div 
                      className={`description-text text-muted lh-lg ${isDescExpanded ? 'expanded' : 'collapsed'}`}
                      dangerouslySetInnerHTML={{ __html: description }}
                    />
                    <button 
                      className="btn btn-link text-success p-0 mt-2 fw-semibold text-decoration-none d-flex align-items-center gap-1"
                      onClick={() => setIsDescExpanded(!isDescExpanded)}
                    >
                      {isDescExpanded ? (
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

              {/* Coupons List & Filters */}
              <div>
                <div className="coupon-filter-tabs bg-white rounded shadow-sm p-2 mb-3 d-flex flex-wrap gap-2 border border-light">
                  <button 
                    onClick={() => setSelectedTab('all')}
                    className={`btn btn-sm px-3 py-2 fw-semibold rounded transition-all ${selectedTab === 'all' ? 'btn-success text-white' : 'btn-light text-secondary'}`}
                  >
                    All ({coupons.length})
                  </button>
                  <button 
                    onClick={() => setSelectedTab('verify')}
                    className={`btn btn-sm px-3 py-2 fw-semibold rounded transition-all ${selectedTab === 'verify' ? 'btn-success text-white' : 'btn-light text-secondary'}`}
                  >
                    Verified ({coupons.filter(c => c.verified).length})
                  </button>
                  <button 
                    onClick={() => setSelectedTab('codes')}
                    className={`btn btn-sm px-3 py-2 fw-semibold rounded transition-all ${selectedTab === 'codes' ? 'btn-success text-white' : 'btn-light text-secondary'}`}
                  >
                    Codes ({coupons.filter(c => c.isCode).length})
                  </button>
                  <button 
                    onClick={() => setSelectedTab('deals')}
                    className={`btn btn-sm px-3 py-2 fw-semibold rounded transition-all ${selectedTab === 'deals' ? 'btn-success text-white' : 'btn-light text-secondary'}`}
                  >
                    Deals ({coupons.filter(c => !c.isCode).length})
                  </button>
                </div>

                <div className="coupons-grid d-flex flex-column gap-3">
                  {filteredCoupons.length > 0 ? (
                    filteredCoupons.map((coupon) => (
                      <article 
                        key={coupon._id || coupon.id} 
                        className={`coupon-card bg-white rounded shadow-sm overflow-hidden border transition-all ${coupon.isCode ? 'border-success-subtle' : 'border-light'}`}
                      >
                        <div className="row g-0 align-items-stretch">
                          
                          {/* Discount Left Badge */}
                          <div className="col-12 col-md-3 discount-badge-col d-flex flex-column align-items-center justify-content-center text-center p-3">
                            <span className="discount-amount fw-bold text-success">{coupon.discount}</span>
                            <span className="discount-type text-muted small fw-semibold text-uppercase mt-1">
                              {coupon.isCode ? 'Promo Code' : 'Offer Deal'}
                            </span>
                          </div>

                          {/* Coupon Details */}
                          <div className="col-12 col-md-6 border-start border-md-light p-3 d-flex flex-column justify-content-center">
                            <div className="d-flex align-items-center gap-2 mb-2">
                              {coupon.verified && (
                                <span className="badge bg-success-subtle text-success border border-success-subtle d-flex align-items-center gap-1 py-1 px-2">
                                  <i className="mdi mdi-checkbox-marked-circle-outline"></i> Verified
                                </span>
                              )}
                            </div>
                            <h3 className="coupon-title h6 fw-bold text-dark mb-2 lh-base">{coupon.title}</h3>
                            {coupon.helperText && (
                              <p className="coupon-helper text-muted small mb-0">{coupon.helperText}</p>
                            )}
                          </div>

                          {/* Action Button Right */}
                          <div className="col-12 col-md-3 p-3 d-flex align-items-center justify-content-center text-center">
                            {coupon.isCode ? (
                              <div className="get-code-btn-wrapper position-relative w-100 hover-scale">
                                <button 
                                  onClick={() => handleCouponAction(coupon)}
                                  className="btn btn-success w-100 py-2.5 fw-bold get-code-btn d-flex align-items-center justify-content-center gap-2"
                                >
                                  Get Code <i className="mdi mdi-chevron-right"></i>
                                </button>
                                <span className="code-masked-badge">{coupon.code.substring(0, 3)}***</span>
                              </div>
                            ) : (
                              <button 
                                onClick={() => handleCouponAction(coupon)}
                                className="btn btn-outline-success w-100 py-2.5 fw-bold hover-scale"
                              >
                                Get Deal <i className="mdi mdi-arrow-right"></i>
                              </button>
                            )}
                          </div>

                        </div>
                      </article>
                    ))
                  ) : (
                    <div className="bg-white rounded shadow-sm p-5 text-center border border-light my-3">
                      <i className="mdi mdi-ticket-percent-outline text-muted display-4 mb-3 d-block"></i>
                      <p className="text-secondary mb-0 fw-semibold">No coupons match your filter criteria.</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Steps and FAQ Section */}
              <div className="bg-white rounded shadow-sm p-4 border border-light">
                
                {/* How to Apply */}
                {howToApply && howToApply.length > 0 && (
                  <div className="how-to-apply-section mb-4">
                    <h3 className="h5 fw-bold text-dark border-bottom pb-2 mb-3">
                      How to apply {name} coupon codes
                    </h3>
                    <div className="steps-container d-flex flex-column gap-3">
                      {howToApply.map((step, idx) => (
                        <div key={idx} className="step-item d-flex gap-3 align-items-start">
                          <span className="step-number bg-success-subtle text-success fw-bold rounded-circle d-flex align-items-center justify-content-center" style={{ width: '28px', height: '28px', minWidth: '28px' }}>
                            {idx + 1}
                          </span>
                          <p className="step-text text-muted mb-0 lh-base">{step}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* FAQs */}
                {faqs && faqs.length > 0 && (
                  <div className="faqs-section pt-3 border-top">
                    <h3 className="h5 fw-bold text-dark border-bottom pb-2 mb-3">
                      {name} Questions &amp; Answers
                    </h3>
                    <div className="faq-list d-flex flex-column gap-3">
                      {faqs.map((faq, idx) => (
                        <div key={idx} className="faq-item p-3 bg-light rounded border border-light-subtle">
                          <h4 className="h6 fw-bold text-dark mb-2 d-flex gap-2">
                            <span className="text-success fw-extrabold">Q:</span>
                            {faq.question.replace(/^Q:\s*/i, '')}
                          </h4>
                          <p className="text-muted small mb-0 d-flex gap-2 lh-lg">
                            <span className="text-secondary fw-extrabold">A:</span>
                            {faq.answer.replace(/^A:\s*/i, '')}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

              </div>

            </div>
          </div>

        </div>

      </div>

      {/* Copy Code Modal */}
      {activeModalCoupon && (
        <div className="modal-backdrop-custom d-flex align-items-center justify-content-center p-3 animate-fade-in">
          <div className="modal-content-custom bg-white rounded shadow-lg overflow-hidden border border-light p-4 animate-scale-up position-relative" style={{ maxWidth: '500px', width: '100%' }}>
            
            <button 
              onClick={() => setActiveModalCoupon(null)}
              className="btn-close-modal border-0 bg-transparent text-secondary position-absolute top-0 right-0 p-3 fs-4"
              aria-label="Close modal"
            >
              <i className="mdi mdi-close"></i>
            </button>

            <div className="text-center pt-2">
              <div className="modal-logo-wrapper mx-auto mb-3 border rounded p-2 bg-white d-flex align-items-center justify-content-center aspect-ratio-1 shadow-xs" style={{ width: '90px' }}>
                <img 
                  src={logo || '/images/logo-couponreals-new.png'} 
                  alt={name} 
                  className="img-fluid rounded" 
                />
              </div>
              <h3 className="h5 fw-bold text-dark mb-1">Coupon code for {name}</h3>
              <p className="text-muted small mb-4">{activeModalCoupon.title}</p>

              {/* Code display and copy block */}
              <div className="copy-code-container bg-light rounded border p-3 d-flex align-items-center justify-content-between mb-4">
                <span className="coupon-code-string font-monospace fw-bold text-dark fs-4 tracking-wide">{activeModalCoupon.code}</span>
                <button 
                  onClick={() => copyToClipboard(activeModalCoupon.code)}
                  className={`btn px-4 py-2 fw-bold transition-all ${copied ? 'btn-success text-white' : 'btn-outline-success'}`}
                >
                  {copied ? (
                    <>
                      <i className="mdi mdi-check"></i> Copied!
                    </>
                  ) : (
                    'Copy Code'
                  )}
                </button>
              </div>

              <p className="text-muted small mb-3">
                We have opened {name}'s page in a new browser tab for you.
              </p>
              
              <div className="d-flex flex-column gap-2">
                <a 
                  href={activeModalCoupon.url} 
                  target="_blank" 
                  rel="nofollow noopener noreferrer"
                  className="btn btn-success py-2 fw-semibold"
                >
                  Go to Checkout at {name}
                </a>
                <button 
                  onClick={() => setActiveModalCoupon(null)}
                  className="btn btn-link text-secondary text-decoration-none small"
                >
                  Close window
                </button>
              </div>

            </div>

          </div>
        </div>
      )}

    </div>
  );
};

export default StoreDetailPage;
