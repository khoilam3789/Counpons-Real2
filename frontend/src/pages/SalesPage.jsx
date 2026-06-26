import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Swiper, SwiperSlide } from 'swiper/react';
import 'swiper/css';
import './SalesPage.css';

import { salesEvents } from '../data/salesPageData';
import { deals } from '../data/deals';
import { api } from '../utils/api';

const SalesPage = () => {
    const { slug } = useParams();
    
    // States for portal and details
    const [events, setEvents] = useState([]);
    const [category, setCategory] = useState(null);
    const [categoryStores, setCategoryStores] = useState([]);
    const [categoryCoupons, setCategoryCoupons] = useState([]);
    
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Hardcoded theme settings mapping for known event slugs
    const staticPortalMeta = {
        'christmas-sales': {
            desc: 'Discover the best deals and coupons for your Christmas shopping in 2025. Save big on electronics, fashion, and home goods.',
            themeColor: '#b91c1c',
            themeGradient: 'linear-gradient(135deg, #15803d 0%, #b91c1c 100%)',
            banner: '/images/sales/christmas-sales.jpg'
        },
        'black-friday-sales': {
            desc: 'The ultimate shopping event of the year! Find the deepest discounts, exclusive promo codes, and limited-time doorbusters.',
            themeColor: '#0f172a',
            themeGradient: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
            banner: '/images/sales/black-friday-sales.jpg'
        },
        'halloween-sales': {
            desc: 'Spooktacular savings are waiting for you! Grab the best discount codes and promotions for Halloween costumes, candies, and decor.',
            themeColor: '#f97316',
            themeGradient: 'linear-gradient(135deg, #f97316 0%, #7c3aed 100%)',
            banner: '/images/sales/halloween-sales.jpg'
        },
        'new-years-eve-sale': {
            desc: 'Ring in the new year with massive savings. Shop top categories with verified promo codes and holiday coupons.',
            themeColor: '#d97706',
            themeGradient: 'linear-gradient(135deg, #1e3a8a 0%, #d97706 100%)',
            banner: '/images/sales/new-years-eve-sale.jpg'
        },
        'thanksgiving-sales': {
            desc: 'Give thanks and save money on your holiday shopping. Explore hand-picked deals and special offers from popular brands.',
            themeColor: '#b45309',
            themeGradient: 'linear-gradient(135deg, #b45309 0%, #78350f 100%)',
            banner: '/images/sales/thanksgiving-sales.jpg'
        },
        'valentines-day': {
            desc: "Show your love without overspending. Find romantic gifts, chocolates, flowers, and fashion deals with verified coupons.",
            themeColor: '#be123c',
            themeGradient: 'linear-gradient(135deg, #f43f5e 0%, #be123c 100%)',
            banner: '/images/sales/valentines-day.jpg'
        },
        'earth-day': {
            desc: 'Celebrate Earth Day with sustainable shopping and eco-friendly deals. Invest in our planet with verified green offers.',
            themeColor: '#059669',
            themeGradient: 'linear-gradient(135deg, #059669 0%, #0284c7 100%)',
            banner: '/images/sales/earth-day.jpg'
        }
    };

    // 1. Fetch portal view data (all event categories)
    useEffect(() => {
        if (!slug) {
            const fetchPortalEvents = async () => {
                setLoading(true);
                try {
                    const res = await api.get('/categories');
                    if (res?.success && Array.isArray(res.data)) {
                        // Filter categories where type is 'event'
                        const eventCats = res.data.filter(c => c.type === 'event');
                        
                        // Merge with hardcoded theme / desc meta
                        const merged = eventCats.map(cat => {
                            const meta = staticPortalMeta[cat.slug] || {
                                desc: cat.description || `Exclusive discounts, coupons, and promo codes for ${cat.name}.`,
                                themeColor: '#16a34a',
                                themeGradient: 'linear-gradient(135deg, #16a34a 0%, #15803d 100%)',
                                banner: 'https://res.cloudinary.com/dplizsrqi/image/upload/v1781272092/couponreals/images/5edbef9d98c316cd2fa54d10b3428388.jpg'
                            };
                            return {
                                slug: cat.slug,
                                title: cat.name,
                                desc: meta.desc,
                                themeColor: meta.themeColor,
                                themeGradient: meta.themeGradient,
                                banner: meta.banner
                            };
                        });
                        setEvents(merged);
                    }
                } catch (err) {
                    console.error('Failed to load event sales portal data:', err);
                    setError(err.message);
                } finally {
                    setLoading(false);
                }
            };
            fetchPortalEvents();
        }
    }, [slug]);

    // 2. Fetch specific event details when slug is present
    useEffect(() => {
        if (slug) {
            const fetchEventDetails = async () => {
                setLoading(true);
                setError(null);
                try {
                    // Fetch category metadata
                    const catRes = await api.get(`/categories/${slug}`);
                    if (!catRes?.data) {
                        throw new Error('Event category not found');
                    }
                    setCategory(catRes.data);

                    // Fetch stores in category
                    try {
                        const storesRes = await api.get(`/categories/${slug}/stores`);
                        setCategoryStores(storesRes?.data?.items || []);
                    } catch (e) {
                        console.warn('No stores loaded for this category', e);
                        setCategoryStores([]);
                    }

                    // Fetch coupons in category
                    try {
                        const couponsRes = await api.get(`/categories/${slug}/coupons`);
                        setCategoryCoupons(couponsRes?.data?.items || []);
                    } catch (e) {
                        console.warn('No coupons loaded for this category', e);
                        setCategoryCoupons([]);
                    }

                } catch (err) {
                    console.error('Failed to load event details:', err);
                    setError(err.message);
                } finally {
                    setLoading(false);
                }
            };
            fetchEventDetails();
            window.scrollTo(0, 0);
        }
    }, [slug]);

    // Render loading state
    if (loading) {
        return (
            <div className="container py-5 text-center my-5" style={{ minHeight: '60vh' }}>
                <div className="spinner-border text-success mt-5"></div>
            </div>
        );
    }

    // Portal rendering (if no slug)
    if (!slug) {
        return (
            <div className="sales-portal">
                <div className="container">
                    <h1 className="portal-title">Shopping Festivals & Holiday Sales</h1>
                    <p className="portal-subtitle">
                        Discover the biggest shopping events of the year. Grab verified coupon codes, exclusive discounts, and massive savings from thousands of online stores.
                    </p>
                    <div className="events-grid">
                        {events.map((evt, idx) => (
                            <Link key={idx} to={`/sales/${evt.slug}`} className="event-portal-card">
                                <div className="event-card-banner">
                                    <img src={evt.banner} alt={evt.title} loading="lazy" />
                                </div>
                                <div className="event-card-theme-line" style={{ background: evt.themeGradient }}></div>
                                <div className="event-card-body">
                                    <h3 className="event-card-title">{evt.title}</h3>
                                    <p className="event-card-desc">{evt.desc}</p>
                                    <button 
                                        className="event-card-btn" 
                                        style={{ backgroundColor: evt.themeColor }}
                                    >
                                        Explore Deals
                                        <i className="fa fa-arrow-right" aria-hidden="true"></i>
                                    </button>
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    // Dynamic sales event rendering from MongoDB
    if (error || !category) {
        return (
            <div className="container text-center py-5" style={{ minHeight: '60vh' }}>
                <h2 className="text-danger mb-3">Event Not Found</h2>
                <p className="text-muted">The sales shopping event you are looking for does not exist or has expired.</p>
                <Link to="/sales" className="btn btn-success mt-3 px-4 py-2">Back to Sales Events</Link>
            </div>
        );
    }

    // Determine banner image, fallback to general banner
    const bannerImage = staticPortalMeta[slug]?.banner || 'https://res.cloudinary.com/dplizsrqi/image/upload/v1781272092/couponreals/images/5edbef9d98c316cd2fa54d10b3428388.jpg';

    // Map carousel stores
    const carouselStoresMapped = categoryStores.map(store => ({
        name: store.name,
        image: store.logo || '/images/logo-couponreals-new.png',
        url: `/store/${store.slug}`
    }));

    // If category has no custom coupons, fall back to general deals to prevent empty UI
    const couponsToRender = categoryCoupons.length > 0 
        ? categoryCoupons.map(coupon => ({
            name: coupon.title,
            image: coupon.store?.logo || '/images/logo-couponreals-new.png',
            oldPrice: coupon.isCode ? 'Code' : 'Deal',
            price: coupon.discount || 'Active',
            url: coupon.dealUrl || `/store/${coupon.store?.slug || ''}`,
            isCoupon: true
        }))
        : deals.map(d => ({ ...d, isCoupon: false }));

    return (
        <div style={{ backgroundColor: '#fff' }}>
            {/* Top Banner */}
            <div className="container-fluid p-0 m-0">
                <img 
                    className="lazyloaded" 
                    src={bannerImage} 
                    width="100%" 
                    style={{ maxHeight: '400px', objectFit: 'cover' }} 
                    title={category.name} 
                    alt={category.name} 
                />
            </div>
            
            <div className="container mt-3">
                {carouselStoresMapped.length > 0 && (
                    <>
                        <h3 className="pb-2 pt-5 fw-bold" style={{ textAlign: 'left' }}>Popular Store</h3>
                        <div className="row mb-5">
                            <div className="col-12">
                                <Swiper
                                    spaceBetween={15}
                                    slidesPerView={3}
                                    breakpoints={{
                                        576: { slidesPerView: 4 },
                                        768: { slidesPerView: 6 },
                                        992: { slidesPerView: 8 },
                                    }}
                                    className="main-carousel"
                                >
                                    {carouselStoresMapped.map((store, index) => (
                                        <SwiperSlide key={index}>
                                            <div className="carousel-cell position-relative text-center">
                                                <img 
                                                    width="150" 
                                                    height="150" 
                                                    src={store.image} 
                                                    alt={store.name} 
                                                    className="img-fluid" 
                                                    style={{ maxHeight: '150px', objectFit: 'contain' }} 
                                                    onError={(e) => {
                                                        e.target.src = '/images/logo-couponreals-new.png';
                                                    }}
                                                />
                                                <p className="text-center mb-0 mt-2" style={{ fontSize: '14px', fontWeight: 500 }}>{store.name}</p>
                                                <Link to={store.url} className="stretched-link"></Link>
                                            </div>
                                        </SwiperSlide>
                                    ))}
                                </Swiper>
                            </div>
                        </div>
                    </>
                )}

                <h1 className="title-h1" style={{ textAlign: 'left' }}>{category.name}</h1>
                <div className="row mb-5">
                    {couponsToRender.map((product, index) => (
                        <div key={index} className="col-6 col-md-2 mb-2 px-1">
                            <div className="card h-100 border">
                                <div className="aspect-ratio-1 position-relative" style={{ height: '140px' }}>
                                    <img 
                                        className="obj-img lazyloaded w-100 h-100 p-2" 
                                        src={product.image} 
                                        alt={product.name} 
                                        style={{ objectFit: 'contain' }} 
                                    />
                                    <span className="tranding position-absolute" style={{ left: '5px', right: 'auto' }}>
                                        <i className="fa fa-bolt"></i>
                                    </span>
                                </div>
                                
                                <div className="card-body d-flex flex-column p-2">
                                    <p className="line-3 mb-2 p-title" style={{ fontSize: '.9rem', fontWeight: 700, minHeight: '3.6rem', overflow: 'hidden' }}>
                                        {product.name}
                                    </p>
                                    <p className="d-flex mt-auto mb-0 align-items-center">
                                        {product.isCoupon ? (
                                            <span>
                                                <span className="badge bg-success-subtle text-success border border-success-subtle px-2 py-1">{product.price}</span>
                                            </span>
                                        ) : (
                                            <span>
                                                <s className="small text-danger d-inline-block me-1">${product.oldPrice}</s>
                                                <label className="h6 m-1 text-success d-inline-block">${product.price}</label>
                                            </span>
                                        )}
                                        <span className="ms-auto text-secondary favorite-btn position-relative" style={{ zIndex: 2, cursor: 'pointer' }}>
                                            <i className="fa fa-heart" aria-hidden="true"></i>
                                        </span>
                                    </p>
                                    <a target="_blank" rel="nofollow" href={product.url} className="btn btn-outline-success btn-sm btn-block mt-2 w-100">
                                        Get Deal
                                    </a>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Body Content */}
                {category.description && (
                    <div className="row mb-3">
                        <div className="col-12">
                            <div className="card border-0">
                                <div 
                                    className="card-body p-0 text-start" 
                                    style={{ fontSize: '1rem', color: '#4b5563', lineHeight: '1.7' }}
                                    dangerouslySetInnerHTML={{ __html: category.description }} 
                                />
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default SalesPage;
