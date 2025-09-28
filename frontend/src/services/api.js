
const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000';

async function apiRequest(endpoint, options = {}) {
  const url = `${BASE_URL}${endpoint}`;
  
  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || 'An unknown API error occurred');
    }
    // For DELETE or other methods that might not return JSON
    if (response.status === 204) {
        return;
    }

    return response.json();
  } catch (error) {
    console.error(`API request to ${endpoint} failed:`, error);
    throw error;
  }
}

// --- API Functions ---

export const login = (email) => {
  return apiRequest("/users/login", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
};

export const getImpactData = (userId) => {
  return apiRequest(`/impact/${userId}`);
};

export const getAllEvents = () => {
  return apiRequest("/events");
};

export const getAllPayments = () => {
  return apiRequest("/payments");
};

export const getAllUsers = () => {
  return apiRequest("/users/users");
};

export const logService = (userId, serviceType, description) => {
  return apiRequest("/events", {
    method: "POST",
    body: JSON.stringify({ userId, serviceType, description }),
  });
};

export const makePayment = (userId, amount) => {
  // In a real app, this would come from an environment variable
  const providerId = "0.0.12345"; 
  return apiRequest("/payments", {
    method: "POST",
    body: JSON.stringify({
      userId,
      providerId,
      amount,
      currency: "HBAR",
    }),
  });
};

export const mintNFT = (serviceLogId) => {
  return apiRequest("/nfts/mint", {
    method: "POST",
    body: JSON.stringify({ serviceLogId }),
  });
};

export const emailProof = (serviceLogId) => {
  return apiRequest("/messaging/send-proof", {
    method: "POST",
    body: JSON.stringify({ serviceLogId }),
  });
};

export const getMetadata = (serviceLogId) => {
  return apiRequest(`/metadata/${serviceLogId}`);
};
