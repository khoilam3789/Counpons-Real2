import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../utils/api';
import './BlogPage.css';

const BlogPage = () => {
    const [blogs, setBlogs] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                const [blogRes, catRes] = await Promise.all([
                    api.get('/blogs?limit=20'),
                    api.get('/categories')
                ]);
                setBlogs(blogRes.data?.items || []);
                setCategories(catRes.data || []);
            } catch (error) {
                console.error("Failed to fetch blog data", error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const topPost = blogs.length > 0 ? blogs[0] : null;
    const latestPosts = blogs; // Show all including top

    if (loading) {
        return (
            <div className="container text-center py-5" style={{ minHeight: '60vh' }}>
                <div className="spinner-border text-success mt-5"></div>
            </div>
        );
    }

    return (
        <div style={{ backgroundColor: '#fff' }}>
            <section className="position-relative container-pages">
                <div className="container blog-container pt-5">
                    
                    {/* Hero Section */}
                    {topPost && (
                    <div className="top-content-container mb-4">
                        <div className="top-panel position-relative overflow-hidden rounded-4 shadow-sm" style={{ height: '400px' }}>
                            <img src={topPost.thumbnail || '/images/clone/b19.jpg'} alt={topPost.title} className="w-100 h-100 object-fit-cover" />
                            <div className="bottom-context position-absolute bottom-0 start-0 w-100 p-4 text-white z-3" style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.8), transparent)' }}>
                                <h1 className="fw-bold mb-2">{topPost.title}</h1>
                                <p className="mb-0 text-white-50 text-truncate-2">{topPost.excerpt}</p>
                            </div>
                            <Link className="overlay position-absolute top-0 start-0 w-100 h-100 z-3" to={`/blog/${topPost.slug}`}></Link>
                        </div>
                    </div>
                    )}

                    {/* Latest Posts */}
                    <div className="content-container pt-3">
                        <p className="content-title pb-3" style={{ fontSize: '18px', color: '#111' }}>Latest Posts</p>
                        <div className="row">
                            {latestPosts.map((post) => (
                                <div key={post._id} className="col-sm-12 col-md-6 col-lg-4 col-xl-4 blog-col mb-4">
                                    <div className="content-panel h-100 shadow-sm rounded-4 overflow-hidden position-relative bg-white border">
                                        <div className="picture position-relative" style={{ height: '220px' }}>
                                            <img src={post.thumbnail || '/images/clone/b20.jpg'} alt={post.title} className="w-100 h-100 object-fit-cover" />
                                            <Link className="overlay position-absolute top-0 start-0 w-100 h-100 z-1" to={`/blog/${post.slug}`}></Link>
                                        </div>
                                        <div className="p-4 d-flex flex-column h-100 position-relative z-2 bg-white">
                                            <div className="d-flex align-items-center mb-3">
                                                <img src="/images/clone/user.png" alt="user" className="rounded-circle me-2" style={{ width: '28px', height: '28px' }} />
                                                <div className="d-flex flex-column lh-sm">
                                                    <span className="fw-bold text-dark small">{post.author?.name || 'Couponreals'}</span>
                                                    <span className="text-muted" style={{ fontSize: '12px' }}>{new Date(post.publishedAt || post.createdAt).toLocaleDateString()}</span>
                                                </div>
                                            </div>
                                            <h5 className="fw-bold mb-2 text-dark text-truncate-2">
                                                <Link to={`/blog/${post.slug}`} className="text-dark text-decoration-none hover-primary">{post.title}</Link>
                                            </h5>
                                            <p className="text-muted small text-truncate-3 mb-0">{post.excerpt}</p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                        
                        {/* Post Categories */}
                        <h3 className="pb-2 pt-5 fw-bold" style={{ color: '#111', fontSize: '20px' }}>Post Categories</h3>
                        <div className="row mb-5 pb-4">
                            <div className="col-12">
                                {categories.map((cat) => (
                                    <Link key={cat._id} className="btn category-btn btn-light rounded-pill border me-2 mb-2 px-4 shadow-sm fw-medium" to={`/categories/${cat.slug}`}>
                                        {cat.name}
                                    </Link>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default BlogPage;
