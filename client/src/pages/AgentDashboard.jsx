import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getMyProperties, deleteProperty } from '../services/propertyService';
import { getMyListingsInquiries } from '../services/inquiryService';
import Spinner from '../components/Spinner';
import './AgentDashboard.css';

function formatPrice(price) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(price);
}

export default function AgentDashboard() {
  const [properties, setProperties] = useState(null);
  const [inquiries, setInquiries] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('listings');

  useEffect(() => { load(); }, []);

  async function load() {
    setLoading(true);
    setError('');
    try {
      const [props, inqs] = await Promise.all([getMyProperties(), getMyListingsInquiries()]);
      setProperties(props);
      setInquiries(inqs);
    } catch {
      setError('Could not load your dashboard.');
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this listing? This cannot be undone.')) return;
    try {
      await deleteProperty(id);
      setProperties((prev) => prev.filter((p) => p.id !== id));
    } catch {
      alert('Could not delete this listing.');
    }
  }

  if (loading) return <Spinner label="Loading your dashboard" />;

  return (
    <div className="container agent-dashboard">
      <div className="agent-dashboard-header">
        <h2>Agent dashboard</h2>
        <Link to="/agent/properties/new" className="btn btn-primary">+ Add listing</Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="agent-tabs">
        <button className={tab === 'listings' ? 'is-active' : ''} onClick={() => setTab('listings')}>
          Listings ({properties?.length ?? 0})
        </button>
        <button className={tab === 'inquiries' ? 'is-active' : ''} onClick={() => setTab('inquiries')}>
          Inquiries ({inquiries?.length ?? 0})
        </button>
      </div>

      {tab === 'listings' && (
        properties.length === 0 ? (
          <div className="empty-state">
            <span className="stamp">No listings yet</span>
            <p>Add your first property to start receiving inquiries.</p>
          </div>
        ) : (
          <table className="agent-table">
            <thead>
              <tr><th>Title</th><th>Location</th><th>Price</th><th>Status</th><th></th></tr>
            </thead>
            <tbody>
              {properties.map((p) => (
                <tr key={p.id}>
                  <td><Link to={`/properties/${p.id}`}>{p.title}</Link></td>
                  <td>{p.location}</td>
                  <td className="price">{formatPrice(p.price)}</td>
                  <td><span className="spec-chip">{p.readyToMove ? 'Ready' : 'Under construction'}</span></td>
                  <td className="agent-table-actions">
                    <Link to={`/agent/properties/${p.id}/edit`} className="btn btn-secondary">Edit</Link>
                    <button className="btn btn-danger" onClick={() => handleDelete(p.id)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )
      )}

      {tab === 'inquiries' && (
        inquiries.length === 0 ? (
          <div className="empty-state">
            <span className="stamp">No inquiries yet</span>
            <p>Inquiries submitted on your listings will show up here.</p>
          </div>
        ) : (
          <div className="agent-inquiries">
            {inquiries.map((inq) => (
              <div key={inq.id} className="agent-inquiry-card form-card">
                <div className="agent-inquiry-top">
                  <strong>{inq.name}</strong>
                  <span className="stamp">{inq.property?.title}</span>
                </div>
                <p>{inq.message}</p>
                <div className="agent-inquiry-meta">
                  <span>{inq.email}</span>
                  {inq.phone && <span>{inq.phone}</span>}
                  {inq.preferredVisitDate && <span>Visit: {inq.preferredVisitDate}</span>}
                </div>
              </div>
            ))}
          </div>
        )
      )}
    </div>
  );
}
