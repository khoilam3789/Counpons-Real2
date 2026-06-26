import { useState, useEffect } from 'react';
import { api } from '../../utils/api';
import './AboutSection.css';

const AboutSection = () => {
  const [settings, setSettings] = useState(null);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await api.get('/settings');
        if (res.data) setSettings(res.data);
      } catch (err) {
        console.error("Failed to load settings", err);
      }
    };
    fetchSettings();
  }, []);

  return (
    <section className="about-section">
      {/* Mission Sub-section */}
      <div className="mission-subsection section-padding">
        <div className="container">
          <div className="mission-grid">
            <div className="mission-content animate-fade-in">
              <h3 className="section-title text-left">{settings?.aboutTitle || 'Our Mission'}</h3>
              <p className="mission-text">
                {settings?.aboutDescription || 'At CouponReals, our mission is to empower shoppers worldwide by providing seamless access to the best deals and discount codes. We believe everyone deserves to save time and money without compromising on quality or experience. Our dedicated team works tirelessly to discover, verify, and deliver valid coupons from your favorite brands, ensuring a hassle-free checkout every time.'}
              </p>
              <ul className="mission-list">
                <li>Real-time updates on active coupons.</li>
                <li>Partnerships with top global brands.</li>
                <li>A user-friendly platform designed for you.</li>
                <li>Helping you save smarter, every day.</li>
              </ul>
              <button className="btn btn-primary mt-4">Learn More About Us</button>
            </div>
            <div className="mission-images">
              <div className="image-col">
                <img src="/images/2c91ca7d60706c4dcdc08c782d90679a.jpg" alt="Our impact 1" className="img-rounded animate-fade-in" style={{animationDelay: '0.1s'}} />
                <img src="/images/d660bafd935db33014842ddfa591a330.jpg" alt="Our impact 2" className="img-rounded animate-fade-in" style={{animationDelay: '0.2s'}} />
              </div>
              <div className="image-col mt-4">
                <img src="/images/5edbef9d98c316cd2fa54d10b3428388.jpg" alt="Our impact 3" className="img-rounded animate-fade-in" style={{animationDelay: '0.3s'}} />
                <img src="/images/635a650cbfc49bce87914736f827e1ba.jpg" alt="Our impact 4" className="img-rounded animate-fade-in" style={{animationDelay: '0.4s'}} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Services Sub-section */}
      <div className="services-subsection section-padding section-bg">
        <div className="container">
          <div className="services-grid">
            <div className="service-card animate-fade-in">
              <div className="service-icon">
                <img src="/images/24c7e3a8-087d-4654-8c64-fb5dac9ae59c.svg" alt="Search Deals" />
              </div>
              <h4>Search Deals</h4>
              <p>Quickly find the best discounts by searching our extensive database of top global stores.</p>
            </div>
            <div className="service-card animate-fade-in" style={{animationDelay: '0.2s'}}>
              <div className="service-icon">
                <img src="/images/df9385a3-163f-4714-abf0-3bf0e22bfc49.svg" alt="Verify Coupons" />
              </div>
              <h4>Verify Coupons</h4>
              <p>Our team ensures all promo codes are tested and working to guarantee maximum savings.</p>
            </div>
            <div className="service-card animate-fade-in" style={{animationDelay: '0.4s'}}>
              <div className="service-icon">
                <img src="/images/44ac82c3-fcef-4fcb-b1aa-9c45c81d78bf.svg" alt="Save Money" />
              </div>
              <h4>Save Money</h4>
              <p>Apply our codes at checkout instantly and watch your final purchase price drop.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Why Choose Us Sub-section */}
      <div className="why-choose-subsection section-padding">
        <div className="container">
          <div className="why-choose-grid">
            <div className="why-choose-image animate-fade-in">
              <img src="/images/7514f3d907758cc3d36b65e575b0d33a.jpg" alt="Why Choose Us" className="img-rounded w-100 shadow-md" />
            </div>
            <div className="why-choose-content animate-fade-in" style={{animationDelay: '0.2s'}}>
              <h3 className="section-title text-left">Why Choose CouponReals?</h3>
              <div className="reasons-list">
                <div className="reason-item">
                  <div className="reason-number">01</div>
                  <div className="reason-text">
                    <h5>Verified Daily</h5>
                    <p>Every coupon is hand-tested and updated daily by our dedicated team of savings experts.</p>
                  </div>
                </div>
                <div className="reason-item">
                  <div className="reason-number">02</div>
                  <div className="reason-text">
                    <h5>Global Reach</h5>
                    <p>We partner with thousands of international retailers covering completely diverse categories from electronics to apparel.</p>
                  </div>
                </div>
                <div className="reason-item">
                  <div className="reason-number">03</div>
                  <div className="reason-text">
                    <h5>100% Free</h5>
                    <p>No memberships, no hidden fees. All of our resources are completely free for all shoppers.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
