import { Link } from 'react-router-dom';
import './Footer.css';

const Footer = () => {
  return (
    <footer className="footer animate-fade-in">
      <div className="container">
        <div className="footer-grid">
          {/* Column 1: Brand & Social */}
          <div className="footer-col brand-col">
            <Link to="/" className="footer-logo">
              <img src="/images/logo-couponreals-new.png" alt="CouponReals" />
            </Link>
            <p className="footer-desc">
              Your source for coupons at checkout. Couponreals offers the biggest working promo codes and exclusive discounts.
            </p>
            <div className="social-links">
              <a href="#" className="social-link" title="Facebook">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path>
                </svg>
              </a>
              <a href="#" className="social-link" title="Twitter">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z"></path>
                </svg>
              </a>
              <a href="#" className="social-link" title="Instagram">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
                </svg>
              </a>
              <a href="#" className="social-link" title="LinkedIn">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path>
                  <rect x="2" y="9" width="4" height="12"></rect>
                  <circle cx="4" cy="4" r="2"></circle>
                </svg>
              </a>
            </div>
          </div>

          {/* Column 2: Trending Stores */}
          <div className="footer-col">
            <h4 className="footer-title">Trending Stores</h4>
            <ul className="footer-links">
              <li><Link to="/store/walmart">Walmart</Link></li>
              <li><Link to="/store/target">Target</Link></li>
              <li><Link to="/store/the-home-depot">The Home Depot</Link></li>
              <li><Link to="/store/new-balance">New Balance</Link></li>
              <li><Link to="/store/adidas">Adidas</Link></li>
            </ul>
          </div>

          {/* Column 3: Resources */}
          <div className="footer-col">
            <h4 className="footer-title">Resources</h4>
            <ul className="footer-links">
              <li><Link to="/categories">Coupons</Link></li>
              <li><Link to="/categories">All Categories</Link></li>
              <li><Link to="/sales">Event Sales</Link></li>
              <li><Link to="/blog">Blog</Link></li>
              <li><a href="#">Submit Coupon</a></li>
            </ul>
          </div>

          {/* Column 4: Company */}
          <div className="footer-col">
            <h4 className="footer-title">Company</h4>
            <ul className="footer-links">
              <li><Link to="/about-us">About Us</Link></li>
              <li><a href="#">Contact Us</a></li>
              <li><a href="#">Careers</a></li>
              <li><a href="#">FAQ</a></li>
            </ul>
          </div>

          {/* Column 5: Notices */}
          <div className="footer-col">
            <h4 className="footer-title">Notices</h4>
            <ul className="footer-links">
              <li><a href="#">Terms of Use</a></li>
              <li><Link to="/privacy-policy">Privacy Policy</Link></li>
              <li><a href="#">Cookie Policy</a></li>
              <li><a href="#">Copyright</a></li>
            </ul>
            <div className="dmca-badge mt-4">
              <a href="#">
                <img src="/images/dmca_protected_sml_120m.png" alt="DMCA badge" />
              </a>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <p>&copy; {new Date().getFullYear()} CouponReals. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
