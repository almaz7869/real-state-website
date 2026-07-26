import { useState } from 'react';
import './SearchFilters.css';

const PROPERTY_TYPES = ['APARTMENT', 'VILLA', 'INDEPENDENT_HOUSE', 'PLOT', 'COMMERCIAL', 'PENTHOUSE'];

export default function SearchFilters({ initial = {}, onSearch }) {
  const [criteria, setCriteria] = useState({
    location: initial.location || '',
    minPrice: initial.minPrice || '',
    maxPrice: initial.maxPrice || '',
    propertyType: initial.propertyType || '',
    bedrooms: initial.bedrooms || '',
    bathrooms: initial.bathrooms || '',
    furnished: initial.furnished ?? '',
    readyToMove: initial.readyToMove ?? '',
  });

  function update(field, value) {
    setCriteria((prev) => ({ ...prev, [field]: value }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    onSearch(criteria);
  }

  function handleReset() {
    const cleared = {
      location: '', minPrice: '', maxPrice: '', propertyType: '',
      bedrooms: '', bathrooms: '', furnished: '', readyToMove: '',
    };
    setCriteria(cleared);
    onSearch(cleared);
  }

  return (
    <form className="search-filters" onSubmit={handleSubmit}>
      <div className="search-filters-row">
        <input
          type="text"
          placeholder="Location — city, neighborhood..."
          value={criteria.location}
          onChange={(e) => update('location', e.target.value)}
          className="search-filters-location"
        />
        <button type="submit" className="btn btn-primary">Search</button>
      </div>

      <div className="search-filters-grid">
        <select value={criteria.propertyType} onChange={(e) => update('propertyType', e.target.value)}>
          <option value="">Any type</option>
          {PROPERTY_TYPES.map((t) => (
            <option key={t} value={t}>{t.replace('_', ' ')}</option>
          ))}
        </select>

        <input
          type="number"
          placeholder="Min price"
          value={criteria.minPrice}
          onChange={(e) => update('minPrice', e.target.value)}
        />
        <input
          type="number"
          placeholder="Max price"
          value={criteria.maxPrice}
          onChange={(e) => update('maxPrice', e.target.value)}
        />
        <select value={criteria.bedrooms} onChange={(e) => update('bedrooms', e.target.value)}>
          <option value="">Beds</option>
          {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}+</option>)}
        </select>
        <select value={criteria.bathrooms} onChange={(e) => update('bathrooms', e.target.value)}>
          <option value="">Baths</option>
          {[1, 2, 3, 4].map((n) => <option key={n} value={n}>{n}+</option>)}
        </select>
        <select value={criteria.furnished} onChange={(e) => update('furnished', e.target.value)}>
          <option value="">Furnished?</option>
          <option value="true">Furnished</option>
          <option value="false">Unfurnished</option>
        </select>
        <select value={criteria.readyToMove} onChange={(e) => update('readyToMove', e.target.value)}>
          <option value="">Availability</option>
          <option value="true">Ready to move</option>
          <option value="false">Under construction</option>
        </select>

        <button type="button" className="btn btn-secondary" onClick={handleReset}>Clear</button>
      </div>
    </form>
  );
}
