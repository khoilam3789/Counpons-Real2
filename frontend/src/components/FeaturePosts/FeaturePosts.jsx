import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../utils/api';
import './FeaturePosts.css';

const PostCard = ({ post }) => (
  <article className="post-card animate-fade-in">
    <Link to={`/blog/${post.slug}`} className="post-image-link">
      <div className="post-image-wrapper">
        <img src={post.thumbnail || 'https://via.placeholder.com/600x400'} alt={post.title} className="post-image" />
        <div className="post-overlay">
          <span className="read-more-text">Read Article</span>
        </div>
      </div>
    </Link>
    <div className="post-content">
      <h3 className="post-title">
        <Link to={`/blog/${post.slug}`}>{post.title}</Link>
      </h3>
      <p className="post-excerpt">{post.excerpt}</p>
      <Link to={`/blog/${post.slug}`} className="post-read-more">
        Continue Reading
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{marginLeft: '4px'}}>
          <line x1="5" y1="12" x2="19" y2="12"></line>
          <polyline points="12 5 19 12 12 19"></polyline>
        </svg>
      </Link>
    </div>
  </article>
);

const FeaturePosts = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const res = await api.get('/blogs?limit=4');
        if (res.data?.items) {
          setPosts(res.data.items);
        }
      } catch (err) {
        console.error("Failed to fetch posts", err);
      } finally {
        setLoading(false);
      }
    };
    fetchPosts();
  }, []);

  if (loading) return null;
  if (!posts || posts.length === 0) return null;

  return (
    <section className="feature-posts section-padding">
      <div className="container">
        <div className="section-header">
          <h3 className="section-title mb-0">Feature Post</h3>
          <a href="#" className="view-all-link">
            View All Posts
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="5" y1="12" x2="19" y2="12"></line>
              <polyline points="12 5 19 12 12 19"></polyline>
            </svg>
          </a>
        </div>
        
        <div className="posts-grid">
          {posts.map((post) => (
            <PostCard key={post._id} post={post} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturePosts;
