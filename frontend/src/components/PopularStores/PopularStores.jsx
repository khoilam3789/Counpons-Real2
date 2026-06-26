import { useState, useEffect } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Pagination } from 'swiper/modules';
import { Link } from 'react-router-dom';
import { api } from '../../utils/api';

import 'swiper/css';
import 'swiper/css/pagination';
import './PopularStores.css';

const PopularStores = () => {
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStores = async () => {
      try {
        const res = await api.get('/stores/popular');
        if (res.data) setStores(res.data);
      } catch (err) {
        console.error("Failed to load popular stores", err);
      } finally {
        setLoading(false);
      }
    };
    fetchStores();
  }, []);

  if (loading) return null; // Or a skeleton loader
  if (!stores || stores.length === 0) return null;

  return (
    <section className="popular-stores section-padding">
      <div className="container">
        <h3 className="section-title">Popular Store</h3>
        
        <div className="carousel-container animate-fade-in">
          <Swiper
            modules={[Autoplay, Pagination]}
            spaceBetween={20}
            slidesPerView={2}
            autoplay={{ delay: 3000, disableOnInteraction: false }}
            pagination={{ clickable: true, dynamicBullets: true }}
            breakpoints={{
              640: { slidesPerView: 3 },
              768: { slidesPerView: 5 },
              1024: { slidesPerView: 7 },
              1280: { slidesPerView: 9 },
            }}
            loop={stores.length > 9}
            className="stores-swiper"
          >
            {stores.map((store, index) => (
              <SwiperSlide key={store._id}>
                <Link to={`/store/${store.slug}`} className="store-card">
                  <div className="store-logo-wrapper">
                    <img src={store.logo || 'https://via.placeholder.com/150'} alt={store.name} className="store-logo" />
                  </div>
                  <p className="store-name">{store.name}</p>
                </Link>
              </SwiperSlide>
            ))}
          </Swiper>
        </div>
      </div>
    </section>
  );
};

export default PopularStores;
