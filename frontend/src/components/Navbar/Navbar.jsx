import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../utils/api';
import './Navbar.css';

const Navbar = () => {
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [navItems, setNavItems] = useState([
    {
      name: 'Category',
      subItems: [{ name: 'All categories', url: '/categories' }]
    },
    {
      name: 'Event Sales',
      subItems: [{ name: 'All Sales', url: '/sales' }]
    }
  ]);

  const toggleDropdown = (index) => {
    setActiveDropdown(activeDropdown === index ? null : index);
  };

  useEffect(() => {
    const fetchNavData = async () => {
      try {
        const res = await api.get('/categories');
        if (res?.success && Array.isArray(res.data)) {
          const allCategories = res.data;
          
          // Filter store/both categories
          const storeCats = allCategories
            .filter(c => c.type === 'store' || c.type === 'both')
            .map(c => ({ name: c.name, url: `/coupons/${c.slug}` }));

          // Filter event categories
          const eventCats = allCategories
            .filter(c => c.type === 'event')
            .map(c => ({ name: c.name, url: `/sales/${c.slug}` }));

          setNavItems([
            {
              name: 'Category',
              subItems: [
                { name: 'All categories', url: '/categories' },
                ...storeCats
              ]
            },
            {
              name: 'Event Sales',
              subItems: [
                { name: 'All Sales', url: '/sales' },
                ...eventCats
              ]
            }
          ]);
        }
      } catch (err) {
        console.error('Error fetching categories for navigation:', err);
      }
    };
    fetchNavData();
  }, []);

  return (
    <nav id="navbar" className="navbar pt-4 pb-0" style={{ backgroundColor: '#16a34a' }}>
      <div className="container-fluid w-100 d-block px-3">
        <div className="row align-items-center" style={{ '--bs-gutter-x': 0 }}>
          
          {/* LOGO */}
          <div className="col-xs-12 col-lg-3 text-center mb-3 mb-lg-0">
            <Link to="/">
              <img src="/images/logo-couponreals-new.png" style={{ width: '80%', maxWidth: '280px' }} alt="logo" />
            </Link>
          </div>

          {/* MIDDLE: Search + Navbar */}
          <div className="col-xs-12 col-lg-7 text-center">
            
            {/* Search Bar */}
            <form className="form-search-header mx-auto p-1 py-md-2" style={{ maxWidth: '800px' }} onSubmit={(e) => e.preventDefault()}>
              <div className="input-group input-group-lg bg-white rounded shadow-sm">
                <input 
                  type="text" 
                  className="form-control border-0 bg-transparent shadow-none" 
                  placeholder="Search Stores" 
                  style={{ fontSize: '1rem', paddingLeft: '20px' }}
                />
                <span className="input-group-text border-0 bg-transparent" style={{ cursor: 'pointer' }}>
                  &nbsp;&nbsp; <i className="mdi mdi-magnify fs-5 text-muted"></i> &nbsp;&nbsp;
                </span>
              </div>
            </form>

            {/* Links */}
            <div className="row mt-2">
              <div className="col-12 d-flex justify-content-center">
                <ul className="nav coupon-nav-list mb-2 mb-lg-0">
                  <li className="nav-item">
                    <Link className="nav-link text-white fw-medium" to="/products">Feature product</Link>
                  </li>
                  
                  {navItems.map((item, index) => (
                    <li 
                      key={index} 
                      className="nav-item dropdown custom-nav-drop"
                      onMouseEnter={() => window.innerWidth > 991 && setActiveDropdown(index)}
                      onMouseLeave={() => window.innerWidth > 991 && setActiveDropdown(null)}
                    >
                      <button 
                        className="nav-link dropdown-toggle text-white fw-medium border-0 bg-transparent"
                        onClick={() => window.innerWidth <= 991 && toggleDropdown(index)}
                        style={{ outline: 'none' }}
                      >
                        {item.name}
                      </button>
                      
                      <ul className={`dropdown-menu border-0 shadow-sm ${activeDropdown === index ? 'show' : ''}`} style={{ marginTop: '0' }}>
                        {item.subItems.map((sub, idx) => (
                          <li key={idx}>
                            <Link to={sub.url} className="dropdown-item py-2">{sub.name}</Link>
                          </li>
                        ))}
                      </ul>
                    </li>
                  ))}
                  
                  <li className="nav-item">
                    <Link className="nav-link text-white fw-medium" to="/blog">Blog</Link>
                  </li>
                </ul>
              </div>
            </div>
            
          </div>

          {/* RIGHT: Submit Button */}
          <div className="col-xs-12 col-lg-2 text-center mt-3 mt-lg-0">
            <div className="form-search-header mx-auto p-1 py-md-2">
              <button className="btn btn-light fw-bold text-dark px-4 py-2 rounded" type="button" style={{ fontSize: '14px' }}>
                Submit Coupon
              </button>
            </div>
          </div>

        </div>
      </div>
    </nav>
  );
};

export default Navbar;
