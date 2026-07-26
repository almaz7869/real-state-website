import api from './api';

// criteria: { location, minPrice, maxPrice, propertyType, bedrooms, bathrooms, furnished, readyToMove }
// pageParams: { page, size }
export async function searchProperties(criteria = {}, pageParams = { page: 0, size: 12 }) {
  const params = {};
  Object.entries(criteria).forEach(([key, value]) => {
    if (value !== '' && value !== null && value !== undefined) {
      params[key] = value;
    }
  });
  params.page = pageParams.page;
  params.size = pageParams.size;

  const { data } = await api.get('/properties/search', { params });
  return data; // Spring Page: { content, totalElements, totalPages, number, size }
}

export async function getPropertyById(id) {
  const { data } = await api.get(`/properties/${id}`);
  return data;
}

export async function createProperty(propertyDTO) {
  const { data } = await api.post('/properties', propertyDTO);
  return data;
}

export async function updateProperty(id, propertyDTO) {
  const { data } = await api.put(`/properties/${id}`, propertyDTO);
  return data;
}

export async function deleteProperty(id) {
  await api.delete(`/properties/${id}`);
}

export async function uploadPropertyImage(id, file) {
  const formData = new FormData();
  formData.append('file', file);
  const { data } = await api.post(`/properties/${id}/images`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
}

export async function getMyProperties() {
  const { data } = await api.get('/agent/my-properties');
  return data;
}
