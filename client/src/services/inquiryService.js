import api from './api';

export async function submitInquiry(inquiryDTO) {
  const { data } = await api.post('/inquiries', inquiryDTO);
  return data;
}

export async function getInquiriesForProperty(propertyId) {
  const { data } = await api.get(`/inquiries/property/${propertyId}`);
  return data;
}

export async function getMyListingsInquiries() {
  const { data } = await api.get('/inquiries/my-listings');
  return data;
}
