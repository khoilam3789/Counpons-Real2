import { useState, useEffect } from 'react';
import { api } from '../../utils/api';
import './Hero.css';

const Hero = () => {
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
    <section className="hero-section">
      <div className="container">
        <div className="hero-content animate-fade-in">
          <h1 className="hero-title">
            {settings?.heroTitle || 'Shop Now With Thousands Of Discount Codes'}
          </h1>
          <h4 className="hero-subtitle">
            {settings?.heroSubtitle || 'Huge savings with a completely free discount code constantly updated, over the world. Your source for coupons at checkout. Couponreals offers the biggest working promo codes and exclusive discounts'}
          </h4>
        </div>
      </div>
    </section>
  );
};

export default Hero;
