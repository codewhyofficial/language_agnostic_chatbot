// API configuration and utility functions
const API_BASE_URL = 'http://localhost:8000/api';

// Generic API request function
async function apiRequest(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  };

  try {
    const response = await fetch(url, config);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error('API request failed:', error);
    throw error;
  }
}

// API functions for items
export const api = {
  // Get all items
  async getItems() {
    return apiRequest('/items');
  },

  // Get single item by ID
  async getItem(id) {
    return apiRequest(`/items/${id}`);
  },

  // Create new item
  async createItem(item) {
    return apiRequest('/items', {
      method: 'POST',
      body: JSON.stringify(item),
    });
  },

  // Update item
  async updateItem(id, item) {
    return apiRequest(`/items/${id}`, {
      method: 'PUT',
      body: JSON.stringify(item),
    });
  },

  // Delete item
  async deleteItem(id) {
    return apiRequest(`/items/${id}`, {
      method: 'DELETE',
    });
  },

  // Health check
  async healthCheck() {
    return apiRequest('/', {
      baseURL: 'http://localhost:8000',
    });
  },
};
