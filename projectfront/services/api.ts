import AsyncStorage from '@react-native-async-storage/async-storage';

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://192.168.0.96:5000/api';

const api = {
  get: async (url: string, headers = {}) => {
    const token = await AsyncStorage.getItem('authToken');
    const response = await fetch(`${API_BASE_URL}${url}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
        ...headers,
      },
    });
    if (!response.ok) {
      throw new Error((await response.json()).message || 'Request failed');
    }
    return await response.json();
  },

  post: async (url: string, data?: any, headers = {}) => {
    const token = await AsyncStorage.getItem('authToken');
    const response = await fetch(`${API_BASE_URL}${url}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
        ...headers,
      },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      throw new Error((await response.json()).message || 'Request failed');
    }
    return await response.json();
  },

  put: async (url: string, data?: any, headers = {}) => {
    const token = await AsyncStorage.getItem('authToken');
    const response = await fetch(`${API_BASE_URL}${url}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
        ...headers,
      },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      throw new Error((await response.json()).message || 'Request failed');
    }
    return await response.json();
  },

  delete: async (url: string, data?: any, headers = {}) => {
    const token = await AsyncStorage.getItem('authToken');
    const response = await fetch(`${API_BASE_URL}${url}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
        ...headers,
      },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      throw new Error((await response.json()).message || 'Request failed');
    }
    return await response.json();
  },
};

// Auth API service
export const authAPI = {
  signup: async (userData: { username: string; email: string; password: string }) =>
    api.post('/signup', {
      userName: userData.username,
      email: userData.email,
      password: userData.password,
    }),

  login: async (credentials: { email: string; password: string }) =>
    api.post('/login', credentials),

  verifyOTP: async (otpData: { email: string; otp: string }) =>
    api.post('/verify-otp', otpData),

  getProfile: async () => api.get('/profile'),

  updateProfile: async (userData: any) => api.put('/profile', userData),

  logout: async () => api.post('/logout'),

  refreshToken: async (refreshToken: string) =>
    api.post('/refresh-token', { refreshToken }),

  deleteAccount: async (password: string) =>
    api.delete('/account', { password }),

  selectMode: async (mode: string) => api.post('/select-mode', { mode }),

  sendSOS: async (sosData: { userId: string; latitude: number; longitude: number }) =>
    api.post('/send-sos', sosData),
};

// SOS API service
export const sosAPI = {
  testSOS: async (formData: FormData) =>
    fetch(`${API_BASE_URL}/test-sos`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${await AsyncStorage.getItem('authToken')}` },
      body: formData,
    }).then(async (res) => {
      if (!res.ok) throw new Error((await res.json()).message || 'Test SOS failed');
      return res.json();
    }),

  sendSelfHelpSOS: async (formData: FormData) =>
    fetch(`${API_BASE_URL}/self-help-sos`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${await AsyncStorage.getItem('authToken')}` },
      body: formData,
    }).then(async (res) => {
      if (!res.ok) throw new Error((await res.json()).message || 'Self-help SOS failed');
      return res.json();
    }),

  sendOtherHelpSOS: async (formData: FormData) =>
    fetch(`${API_BASE_URL}/other-help-sos`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${await AsyncStorage.getItem('authToken')}` },
      body: formData,
    }).then(async (res) => {
      if (!res.ok) throw new Error((await res.json()).message || 'Other-help SOS failed');
      return res.json();
    }),
};

// Notification API service
export const notificationAPI = {
  getNotifications: async () => api.get('/notifications'),
  markAllSeen: async () => api.put('/notifications/mark-seen'),
  sendNotification: async (notificationData: { userId: string; message: string }) =>
    api.post('/notifications/send', notificationData),
};

// Speed Detection API service (still mock for some endpoints)
export const speedAPI = {
  detectSpeed: async (speedData: {
    userId: string;
    latitude: number;
    longitude: number;
    timestamp: string;
    accuracy?: number;
  }) => api.post('/send-sos', speedData),

  getCurrentSpeed: async (userId: string) => ({
    speed: Math.random() * 80,
    lastUpdated: new Date().toISOString(),
    userId,
  }),

  stopSession: async (userId: string) => ({
    sessionId: `session-${Date.now()}`,
    finalSpeed: Math.random() * 60,
    duration: Math.floor(Math.random() * 3600),
    status: 'completed',
    userId,
  }),
};

export const tokenManager = {
  setTokens: async (token: string, refreshToken: string) => {
    await AsyncStorage.setItem('authToken', token);
    await AsyncStorage.setItem('refreshToken', refreshToken);
  },
  getTokens: async () => ({
    token: await AsyncStorage.getItem('authToken'),
    refreshToken: await AsyncStorage.getItem('refreshToken'),
  }),
  setUser: async (user: any) => AsyncStorage.setItem('user', JSON.stringify(user)),
  getUser: async () => {
    const userData = await AsyncStorage.getItem('user');
    return userData ? JSON.parse(userData) : null;
  },
  clearTokens: async () =>
    AsyncStorage.multiRemove(['authToken', 'refreshToken', 'user']),
};

export default api;
