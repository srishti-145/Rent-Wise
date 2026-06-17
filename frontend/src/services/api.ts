import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

const getAuthHeaders = (token?: string) => ({
  headers: {
    Authorization: `Bearer ${token || localStorage.getItem('rentwise_token')}`
  }
});

export const getPropertyDetail = async (id: string) => {
  const response = await axios.get(`${API_URL}/properties/${id}`);
  return response.data;
};

export const searchProperties = async (filters: any) => {
  const cleanFilters = Object.fromEntries(
    Object.entries(filters).filter(([_, v]) => v != null && v !== '')
  );
  const params = new URLSearchParams(cleanFilters as any);
  const response = await axios.get(`${API_URL}/properties?${params}`);
  return response.data;
};

export const createProperty = async (propertyData: any, token: string) => {
  const response = await axios.post(`${API_URL}/properties`, propertyData, getAuthHeaders(token));
  return response.data;
};

export const updateProperty = async (id: string, propertyData: any, token: string) => {
  const response = await axios.put(`${API_URL}/properties/${id}`, propertyData, getAuthHeaders(token));
  return response.data;
};

export const deleteProperty = async (id: string, token?: string) => {
  const response = await axios.delete(`${API_URL}/properties/${id}`, getAuthHeaders(token));
  return response.data;
};

export const login = async (email: string, password: string) => {
  const response = await axios.post(`${API_URL}/auth/login`, { email, password });
  return response.data;
};

export const register = async (userData: any) => {
  const response = await axios.post(`${API_URL}/auth/register`, userData);
  return response.data;
};

export const addToShortlist = async (listingId: string, token: string) => {
  const response = await axios.post(`${API_URL}/shortlist`, { listingId }, getAuthHeaders(token));
  return response.data;
};

// Landlord Specific
export const getLandlordProperties = async (ownerId: string) => {
  const response = await axios.get(`${API_URL}/properties?ownerId=${ownerId}`);
  return response.data;
};

export const getLandlordLeases = async (token?: string) => {
  const response = await axios.get(`${API_URL}/leases/landlord`, getAuthHeaders(token));
  return response.data;
};

export const getLandlordPayments = async (token?: string) => {
  const response = await axios.get(`${API_URL}/payments/landlord`, getAuthHeaders(token));
  return response.data;
};

export const updatePropertyStatus = async (id: string, status: string, token?: string) => {
  const response = await axios.put(`${API_URL}/properties/${id}`, { status }, getAuthHeaders(token));
  return response.data;
};


