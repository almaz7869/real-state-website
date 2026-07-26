import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getPropertyById } from '../services/propertyService';
import { addFavorite, removeFavorite, getFavorites } from '../services/favoriteService';
import { submitInquiry } from '../services/inquiryService';
import PropertyMap from '../components/PropertyMap';
import Spinner from '../components/Spinner';
import { useAuth } from '../context/AuthContext';
import './PropertyDetail.css';

function formatPrice(price) {
  if (price === null || price === undefined) return '—';
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(price);
}

const EMPTY_INQUIRY = { name: '', email: '', phone: '', preferredVisitDate: '', message: '' };

export default function PropertyDetail() {
  const { id } = useParams();
  const { isAuthenticated } = useAuth();

  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeImage, setActiveImage] = useState(0);
  const [isFavorite, setIsFavorite] = useState(false);

  const [inquiry, setInquiry] = useState(EMPTY_INQUIRY);
  const [inquirySubmitting, setInquirySubmitting] = useState(false);
  const [inquiryStatus, setInquiryStatus] = useState(null); // 'success' | 'error' | null

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    getPropertyById(id)
      .then((data) => { if (!cancelled) setProperty(data); })
      .catch(() => { if (!cancelled) setError('This listing could not be found.'); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [id]);

  useEffect(() => {
    if (!isAuthenticated) return;
    getFavorites()
      .then((favs) => setIsFavorite(favs.some((f) => f.property.id === Number(id))))
      .catch(() => {});
  }, [id, isAuthenticated]);

  async function handleToggleFavorite() {
    if (!isAuthenticated) return;
    try {
      if (isFavorite) {
        await removeFavorite(id);
        setIsFavorite(false);
      } else {
        await addFavorite(id);
        setIsFavorite(true);
      }
    } catch {
      // ignore — user can retry
    }
  }

  async function handleInquirySubmit(e) {
    e.preventDefault();
    setInquirySubmitting(true);
    setInquiryStatus(null);
    try {
      await submitInquiry({ ...inquiry, propertyId: Number(id) });
      setInquiryStatus('success');
      setInquiry(EMPTY_INQUIRY);
    } catch {
      setInquiryStatus('error');
    } finally {
      setInquirySubmitting(false);
    }
  }

  if (loading) return <Spinner label="Pulling up the listing" />;
  if (error) return <div className="container"><div className="alert alert-error">{error}</div></div>;
  if (!property) return null;

  const images = property.imageUrls?.length ? property.imageUrls : [];

  return (
    <div className="container property-detail">
      <Link to="/listings" className="stamp property-detail-back">← Back to listings</Link>

      <div className="property-detail-header">
        <div>
          <span className="stamp">{property.propertyType?.replace('_', ' ')}</span>
          <h1>{property.title}</h1>
          <p className="property-detail-location">{property.location}</p>
        </div>
        <div className="property-detail-price-block">
          <span className="price price-lg">{formatPrice(property.price)}</span>
          {isAuthenticated && (
            <button className={`btn btn-secondary ${isFavorite ? 'is-favorited' : ''}`} onClick={handleToggleFavorite}>
              {isFavorite ? '♥ Saved' : '♡ Save'}
            </button>
          )}
        </div>
      </div>

      <div className="property-detail-gallery">
        {images.length > 0 ? (
          <>
            <div className="gallery-main">
              <img src={images[activeImage]} alt={`${property.title} — photo ${activeImage + 1}`} />
            </div>
            {images.length > 1 && (
              <div className="gallery-thumbs">
                {images.map((img, i) => (
                  <button
                    key={img}
                    className={`gallery-thumb ${i === activeImage ? 'is-active' : ''}`}
                    onClick={() => setActiveImage(i)}
                  >
                    <img src={img} alt={`Thumbnail ${i + 1}`} />
                  </button>
                ))}
              </div>
            )}
          </>
        ) : (
          <div className="gallery-empty stamp">No photos uploaded yet</div>
        )}
      </div>

      <div className="property-detail-grid">
        <div className="property-detail-main">
          <section>
            <h2>About this property</h2>
            <p>{property.description || 'No description provided.'}</p>
          </section>

          <section className="property-detail-specs">
            <div className="spec-item"><span className="stamp">Bedrooms</span><strong>{property.bedrooms}</strong></div>
            <div className="spec-item"><span className="stamp">Bathrooms</span><strong>{property.bathrooms}</strong></div>
            <div className="spec-item"><span className="stamp">Area</span><strong>{property.area}</strong></div>
            <div className="spec-item"><span className="stamp">Furnished</span><strong>{property.furnished ? 'Yes' : 'No'}</strong></div>
            <div className="spec-item"><span className="stamp">Status</span><strong>{property.readyToMove ? 'Ready to move' : 'Under construction'}</strong></div>
          </section>

          <section>
            <h2>Location</h2>
            <PropertyMap
              latitude={property.latitude}
              longitude={property.longitude}
              title={property.title}
              location={property.location}
            />
          </section>
        </div>

        <aside className="property-detail-inquiry">
          <div className="form-card">
            <h3>Contact the agent</h3>
            <p className="property-detail-agent-name">{property.agentName ? `Listed by ${property.agentName}` : ''}</p>

            {inquiryStatus === 'success' && (
              <div className="alert alert-success">Your inquiry was sent. The agent will reach out shortly.</div>
            )}
            {inquiryStatus === 'error' && (
              <div className="alert alert-error">Something went wrong sending your inquiry. Please try again.</div>
            )}

            <form onSubmit={handleInquirySubmit}>
              <div className="field">
                <label htmlFor="inq-name">Name</label>
                <input id="inq-name" required value={inquiry.name}
                  onChange={(e) => setInquiry({ ...inquiry, name: e.target.value })} />
              </div>
              <div className="field">
                <label htmlFor="inq-email">Email</label>
                <input id="inq-email" type="email" required value={inquiry.email}
                  onChange={(e) => setInquiry({ ...inquiry, email: e.target.value })} />
              </div>
              <div className="field">
                <label htmlFor="inq-phone">Phone</label>
                <input id="inq-phone" value={inquiry.phone}
                  onChange={(e) => setInquiry({ ...inquiry, phone: e.target.value })} />
              </div>
              <div className="field">
                <label htmlFor="inq-date">Preferred visit date</label>
                <input id="inq-date" type="date" value={inquiry.preferredVisitDate}
                  onChange={(e) => setInquiry({ ...inquiry, preferredVisitDate: e.target.value })} />
              </div>
              <div className="field">
                <label htmlFor="inq-message">Message</label>
                <textarea id="inq-message" rows={4} value={inquiry.message}
                  onChange={(e) => setInquiry({ ...inquiry, message: e.target.value })} />
              </div>
              <button type="submit" className="btn btn-primary btn-block" disabled={inquirySubmitting}>
                {inquirySubmitting ? 'Sending…' : 'Send inquiry'}
              </button>
            </form>
          </div>
        </aside>
      </div>
    </div>
  );
}
