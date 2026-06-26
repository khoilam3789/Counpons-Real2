import { useState, useEffect } from 'react';
import { api } from '../../utils/api';
import './DealsOfToday.css';

const DealCard = ({ deal }) => (
  <div className="deal-card animate-fade-in">
    <div className="deal-image-wrapper">
      <img src={deal.store?.logo || 'https://via.placeholder.com/150'} alt={deal.store?.name} className="deal-image" style={{ objectFit: 'contain', padding: '10px', background: '#fff' }} />
      <span className="deal-badge-trending">
        <i className="fa fa-bolt"></i>
      </span>
    </div>
    <div className="deal-content">
      <h4 className="deal-title" title={deal.title}>{deal.title}</h4>
      <div className="deal-pricing">
        <div className="price-group">
          {deal.discount && <span className="price-new text-success fw-bold">{deal.discount}</span>}
          {deal.isCode && <span className="badge bg-primary ms-2">{deal.code}</span>}
        </div>
        <button className="deal-favorite-btn" title="Add to favorites">
          <i className="fa fa-heart" aria-hidden="true"></i>
        </button>
      </div>
      <a href={deal.dealUrl || '#'} target="_blank" rel="nofollow noreferrer" className="btn deal-btn">
        Get Deal
      </a>
    </div>
  </div>
);

const DealsOfToday = () => {
  const [deals, setDeals] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDeals = async () => {
      try {
        const res = await api.get('/coupons/deals-of-today');
        if (res.data) setDeals(res.data);
      } catch (err) {
        console.error("Failed to load deals", err);
      } finally {
        setLoading(false);
      }
    };
    fetchDeals();
  }, []);

  if (loading) return null;
  if (!deals || deals.length === 0) return null;

  return (
    <section className="deals-section section-bg section-padding">
      <div className="container">
        <div className="section-header">
          <h3 className="section-title mb-0">Deals Of Today</h3>
          <a href="#" className="view-all-link">
            Event Sales
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="5" y1="12" x2="19" y2="12"></line>
              <polyline points="12 5 19 12 12 19"></polyline>
            </svg>
          </a>
        </div>
        
        <div className="deals-grid">
          {deals.map((deal) => (
            <DealCard key={deal._id} deal={deal} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default DealsOfToday;
