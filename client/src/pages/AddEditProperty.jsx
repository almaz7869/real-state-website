import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  createProperty, updateProperty, getPropertyById, uploadPropertyImage,
} from '../services/propertyService';
import Spinner from '../components/Spinner';
import './AgentDashboard.css';
import './AuthPages.css';

const PROPERTY_TYPES = ['APARTMENT', 'VILLA', 'INDEPENDENT_HOUSE', 'PLOT', 'COMMERCIAL', 'PENTHOUSE'];

const EMPTY_FORM = {
  title: '', description: '', price: '', location: '', propertyType: 'APARTMENT',
  bedrooms: 1, bathrooms: 1, area: '', furnished: false, readyToMove: true,
  latitude: '', longitude: '', imageUrls: [],
};

export default function AddEditProperty() {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (!isEditing) return;
    getPropertyById(id)
      .then((data) => setForm({
        ...data,
        price: data.price ?? '',
        latitude: data.latitude ?? '',
        longitude: data.longitude ?? '',
        imageUrls: data.imageUrls ?? [],
      }))
      .catch(() => setError('Could not load this listing.'))
      .finally(() => setLoading(false));
  }, [id, isEditing]);

  function update(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload = {
        ...form,
        price: Number(form.price),
        bedrooms: Number(form.bedrooms),
        bathrooms: Number(form.bathrooms),
        latitude: form.latitude === '' ? null : Number(form.latitude),
        longitude: form.longitude === '' ? null : Number(form.longitude),
      };

      if (isEditing) {
        await updateProperty(id, payload);
        navigate('/agent');
      } else {
        const created = await createProperty(payload);
        navigate(`/agent/properties/${created.id}/edit`);
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Could not save this listing.');
    } finally {
      setSaving(false);
    }
  }

  async function handleImageUpload(e) {
    const file = e.target.files?.[0];
    if (!file || !isEditing) return;
    setUploading(true);
    try {
      const updated = await uploadPropertyImage(id, file);
      setForm((prev) => ({ ...prev, imageUrls: updated.imageUrls }));
    } catch {
      setError('Image upload failed.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  }

  if (loading) return <Spinner label="Loading listing" />;

  return (
    <div className="container agent-dashboard">
      <h2>{isEditing ? 'Edit listing' : 'Add a new listing'}</h2>

      {error && <div className="alert alert-error">{error}</div>}

      <form className="form-card" onSubmit={handleSubmit} style={{ maxWidth: 640 }}>
        <div className="field">
          <label htmlFor="title">Title</label>
          <input id="title" required value={form.title} onChange={(e) => update('title', e.target.value)} />
        </div>

        <div className="field">
          <label htmlFor="description">Description</label>
          <textarea id="description" rows={4} value={form.description}
            onChange={(e) => update('description', e.target.value)} />
        </div>

        <div className="field">
          <label htmlFor="location">Location</label>
          <input id="location" required value={form.location} onChange={(e) => update('location', e.target.value)} />
        </div>

        <div className="field">
          <label htmlFor="price">Price (USD)</label>
          <input id="price" type="number" required min="0" value={form.price}
            onChange={(e) => update('price', e.target.value)} />
        </div>

        <div className="field">
          <label htmlFor="propertyType">Property type</label>
          <select id="propertyType" value={form.propertyType} onChange={(e) => update('propertyType', e.target.value)}>
            {PROPERTY_TYPES.map((t) => <option key={t} value={t}>{t.replace('_', ' ')}</option>)}
          </select>
        </div>

        <div className="field">
          <label htmlFor="bedrooms">Bedrooms</label>
          <input id="bedrooms" type="number" min="0" value={form.bedrooms} onChange={(e) => update('bedrooms', e.target.value)} />
        </div>

        <div className="field">
          <label htmlFor="bathrooms">Bathrooms</label>
          <input id="bathrooms" type="number" min="0" value={form.bathrooms} onChange={(e) => update('bathrooms', e.target.value)} />
        </div>

        <div className="field">
          <label htmlFor="area">Area (e.g. 2500 sq ft)</label>
          <input id="area" value={form.area} onChange={(e) => update('area', e.target.value)} />
        </div>

        <div className="field">
          <label htmlFor="furnished">Furnished</label>
          <select id="furnished" value={String(form.furnished)} onChange={(e) => update('furnished', e.target.value === 'true')}>
            <option value="false">No</option>
            <option value="true">Yes</option>
          </select>
        </div>

        <div className="field">
          <label htmlFor="readyToMove">Availability</label>
          <select id="readyToMove" value={String(form.readyToMove)} onChange={(e) => update('readyToMove', e.target.value === 'true')}>
            <option value="true">Ready to move</option>
            <option value="false">Under construction</option>
          </select>
        </div>

        <div className="field">
          <label htmlFor="latitude">Latitude (for map pin)</label>
          <input id="latitude" type="number" step="any" value={form.latitude} onChange={(e) => update('latitude', e.target.value)} />
        </div>

        <div className="field">
          <label htmlFor="longitude">Longitude (for map pin)</label>
          <input id="longitude" type="number" step="any" value={form.longitude} onChange={(e) => update('longitude', e.target.value)} />
        </div>

        {isEditing && (
          <div className="field">
            <label htmlFor="image">Photos</label>
            <input id="image" type="file" accept="image/*" onChange={handleImageUpload} disabled={uploading} />
            {uploading && <span className="stamp">Uploading…</span>}
            {form.imageUrls.length > 0 && (
              <div className="agent-image-preview">
                {form.imageUrls.map((url) => <img key={url} src={url} alt="" />)}
              </div>
            )}
          </div>
        )}
        {!isEditing && (
          <p className="stamp">Save the listing first, then you can upload photos.</p>
        )}

        <button type="submit" className="btn btn-primary btn-block" disabled={saving}>
          {saving ? 'Saving…' : isEditing ? 'Save changes' : 'Create listing'}
        </button>
      </form>
    </div>
  );
}
