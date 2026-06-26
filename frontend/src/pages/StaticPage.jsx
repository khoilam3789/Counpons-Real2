import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { staticPagesData } from '../data/staticPagesData';
import './StaticPage.css';

const StaticPage = ({ type }) => {
  const pageData = staticPagesData[type];

  // Scroll to top on page type change
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [type]);

  if (!pageData) {
    return (
      <div className="container py-5 text-center my-5">
        <h2 className="fw-bold text-danger">Page Not Found</h2>
        <p className="text-muted">The page you are looking for does not exist or has not been cloned.</p>
        <Link to="/" className="btn btn-success mt-3 px-4 py-2">
          Back to Home
        </Link>
      </div>
    );
  }

  const { title, content } = pageData;

  return (
    <div className="static-page py-5 bg-white animate-fade-in">
      <div className="container">
        
        {/* Breadcrumb */}
        <nav aria-label="breadcrumb" className="mb-4 d-flex justify-content-center">
          <ol className="breadcrumb bg-transparent p-0 m-0">
            <li className="breadcrumb-item">
              <Link to="/" className="text-decoration-none text-muted">Home</Link>
            </li>
            <li className="breadcrumb-item active text-success fw-semibold" aria-current="page">
              {title}
            </li>
          </ol>
        </nav>

        {/* Content Box */}
        <div className="row justify-content-center">
          <div className="col-12 col-lg-9">
            <article className="static-page-article shadow-xs p-4 p-md-5 rounded border border-light bg-white">
              <div 
                className="static-content-html" 
                dangerouslySetInnerHTML={{ __html: content }} 
              />
            </article>
          </div>
        </div>

      </div>
    </div>
  );
};

export default StaticPage;
