import { products } from '../data/products';
import './ProductsPage.css';

const ProductsPage = () => {
  return (
    <div className="products-page animate-fade-in">
      <div className="products-hero text-center py-5">
        <div className="container">
          <h1 className="fw-bold text-white mb-3">Hot Featured Products & Offers</h1>
          <p className="text-white opacity-75 mx-auto" style={{ maxWidth: '600px' }}>
            Discover the hottest rated products at huge discounts. Limited time offers available now!
          </p>
        </div>
      </div>
      
      <div className="container py-5">
        <div className="row">
          {/* Main Content */}
          <div className="col-12 col-lg-9">
            <div className="products-grid">
              {products.map((product) => (
                <div key={product.id} className="product-card card animate-slide-up">
                  <div className="product-badge">{product.discount || 'Sale'}</div>
                  <img src={product.image} className="card-img-top p-4" alt={product.name} />
                  <div className="card-body text-center mt-auto">
                    <h5 className="card-title fw-bold text-truncate" title={product.name}>{product.name}</h5>
                    <p className="product-price text-success fs-4 fw-bold mb-3">${product.price}</p>
                    <button className="btn btn-primary w-100 fw-bold">Get Deal</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          {/* Sidebar */}
          <div className="col-12 col-lg-3 mt-4 mt-lg-0">
            <div className="sidebar-widget bg-white rounded shadow-sm p-4 sticky-top" style={{ top: '100px' }}>
              <h5 className="fw-bold mb-4 border-bottom pb-2">Filter by Category</h5>
              <ul className="list-unstyled mb-0 sidebar-links">
                <li><a href="#">Electronics</a></li>
                <li><a href="#">Home & Garden</a></li>
                <li><a href="#">Fashion</a></li>
                <li><a href="#">Beauty & Health</a></li>
                <li><a href="#">Sports</a></li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductsPage;
