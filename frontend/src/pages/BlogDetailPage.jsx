import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../utils/api';
import './BlogDetailPage.css'; // We will put some specific styles here if needed

const BlogDetailPage = () => {
    const { slug } = useParams();
    const [blog, setBlog] = useState(null);
    const [recentBlogs, setRecentBlogs] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchBlog = async () => {
            setLoading(true);
            try {
                const res = await api.get(`/blogs/${slug}`);
                setBlog(res.data);

                // Fetch recent blogs for the sidebar
                const recentRes = await api.get('/blogs?limit=5');
                setRecentBlogs(recentRes.data?.items?.filter(b => b.slug !== slug) || []);
            } catch (error) {
                console.error("Failed to fetch blog details", error);
            } finally {
                setLoading(false);
            }
        };

        fetchBlog();
    }, [slug]);

    if (loading) {
        return (
            <div className="container text-center py-5" style={{ minHeight: '60vh' }}>
                <div className="spinner-border text-success mt-5"></div>
            </div>
        );
    }

    if (!blog) {
        return (
            <div className="container text-center py-5" style={{ minHeight: '60vh' }}>
                <h2 className="mt-5 text-muted">Blog post not found</h2>
                <Link to="/blog" className="btn btn-primary mt-3">Back to Blog</Link>
            </div>
        );
    }

    return (
        <div style={{ backgroundColor: '#fff', paddingBottom: '60px' }}>
            <div className="container pt-4 pt-md-5">
                <div className="row g-5">
                    {/* Main Content Area */}
                    <div className="col-lg-8">
                        {/* Breadcrumbs */}
                        <nav aria-label="breadcrumb" className="mb-4">
                            <ol className="breadcrumb">
                                <li className="breadcrumb-item"><Link to="/" className="text-success text-decoration-none">Home</Link></li>
                                <li className="breadcrumb-item"><Link to="/blog" className="text-success text-decoration-none">Blog</Link></li>
                                {blog.category && (
                                    <li className="breadcrumb-item active" aria-current="page">{blog.category.name}</li>
                                )}
                            </ol>
                        </nav>

                        {/* Title and Meta */}
                        <h1 className="fw-bold mb-3" style={{ color: '#111', fontSize: '2.5rem', lineHeight: '1.3' }}>
                            {blog.title}
                        </h1>
                        <div className="d-flex align-items-center mb-4 pb-3 border-bottom text-muted">
                            <div className="me-3 d-flex align-items-center">
                                <img 
                                    src="/images/clone/user.png" 
                                    alt="Author" 
                                    className="rounded-circle me-2" 
                                    style={{ width: '32px', height: '32px' }} 
                                />
                                <span className="fw-medium">{blog.author?.name || 'CouponReals'}</span>
                            </div>
                            <div className="me-3">
                                <i className="mdi mdi-calendar me-1"></i>
                                {new Date(blog.publishedAt || blog.createdAt).toLocaleDateString('en-US', {
                                    year: 'numeric', month: 'long', day: 'numeric'
                                })}
                            </div>
                        </div>

                        {/* Thumbnail */}
                        {blog.thumbnail && (
                            <div className="mb-5 rounded-4 overflow-hidden shadow-sm">
                                <img 
                                    src={blog.thumbnail} 
                                    alt={blog.title} 
                                    className="img-fluid w-100" 
                                    style={{ maxHeight: '500px', objectFit: 'cover' }}
                                />
                            </div>
                        )}

                        {/* Blog Content */}
                        <div className="blog-content ql-editor" dangerouslySetInnerHTML={{ __html: blog.content }}></div>
                        
                        {/* Tags */}
                        {blog.tags && blog.tags.length > 0 && (
                            <div className="mt-5 pt-4 border-top">
                                <h6 className="fw-bold mb-3 text-uppercase text-muted small">Tags</h6>
                                <div className="d-flex flex-wrap gap-2">
                                    {blog.tags.map(tag => (
                                        <span key={tag._id} className="badge bg-light text-dark border px-3 py-2">
                                            {tag.name}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Sidebar */}
                    <div className="col-lg-4">
                        <div className="position-sticky" style={{ top: '2rem' }}>
                            {/* Search Box */}
                            <div className="card shadow-sm border-0 mb-4 bg-light rounded-4">
                                <div className="card-body p-4">
                                    <h5 className="fw-bold mb-3">Search Blog</h5>
                                    <div className="input-group">
                                        <input type="text" className="form-control border-end-0" placeholder="Keywords..." />
                                        <button className="btn btn-success"><i className="mdi mdi-magnify"></i></button>
                                    </div>
                                </div>
                            </div>

                            {/* Recent Posts */}
                            <div className="card shadow-sm border-0 mb-4 rounded-4">
                                <div className="card-body p-4">
                                    <h5 className="fw-bold mb-4 border-bottom pb-2">Recent Posts</h5>
                                    <div className="d-flex flex-column gap-3">
                                        {recentBlogs.map(rb => (
                                            <Link to={`/blog/${rb.slug}`} key={rb._id} className="text-decoration-none d-flex align-items-center group-hover">
                                                <div className="rounded-3 overflow-hidden flex-shrink-0" style={{ width: '80px', height: '80px' }}>
                                                    <img 
                                                        src={rb.thumbnail || '/images/clone/b19.jpg'} 
                                                        alt={rb.title}
                                                        className="w-100 h-100 object-fit-cover"
                                                    />
                                                </div>
                                                <div className="ms-3">
                                                    <h6 className="text-dark fw-bold mb-1 text-truncate-2" style={{ fontSize: '0.95rem' }}>{rb.title}</h6>
                                                    <small className="text-muted">
                                                        {new Date(rb.publishedAt || rb.createdAt).toLocaleDateString()}
                                                    </small>
                                                </div>
                                            </Link>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default BlogDetailPage;
