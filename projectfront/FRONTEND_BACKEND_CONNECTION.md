# Frontend to Backend Connection Guide

## ✅ Connection Status: COMPLETE

Your frontend has been successfully connected to the backend API. Here's what has been implemented:

## 🔗 API Configuration

### Environment Variables
```bash
# Already configured in .env
EXPO_PUBLIC_API_URL=http://localhost:5000/api
EXPO_PUBLIC_ENV=development
```

### Updated Services
1. **api.ts** - Main API service with real backend connection
2. **authAPI** - Authentication endpoints
3. **sosAPI** - SOS functionality endpoints  
4. **notificationAPI** - Notification endpoints
5. **speedAPI** - Speed detection endpoints

## 📋 Available API Services

### 1. Authentication Service (`authAPI`)
```typescript
// Signup
const response = await authAPI.signup({
  username: "john_doe",
  email: "john@example.com", 
  password: "securepassword123"
});

// Login
const response = await authAPI.login({
  email: "john@example.com",
  password: "securepassword123"
});

// Verify OTP
const response = await authAPI.verifyOTP({
  email: "john@example.com",
  otp: "123456"
});

// Get Profile
const profile = await authAPI.getProfile();

// Update Profile
const response = await authAPI.updateProfile({
  name: "John Updated",
  phone: "+1234567890",
  vehicleNumber: "ABC123",
  emergencyContact: "+0987654321"
});

// Select Mode
const response = await authAPI.selectMode("sweet"); // or "street"

// Send SOS
const response = await authAPI.sendSOS({
  userId: "user123",
  latitude: 28.6139,
  longitude: 77.2090
});
```

### 2. SOS Service (`sosAPI`)
```typescript
// Test SOS with media
const formData = new FormData();
formData.append('latitude', '28.6139');
formData.append('longitude', '77.2090');
formData.append('media', {
  uri: imageUri,
  type: 'image/jpeg',
  name: 'sos_image.jpg'
} as any);

const response = await sosAPI.testSOS(formData);

// Self-help SOS
const response = await sosAPI.sendSelfHelpSOS(formData);

// Other-help SOS
const response = await sosAPI.sendOtherHelpSOS(formData);
```

### 3. Notification Service (`notificationAPI`)
```typescript
// Get notifications
const notifications = await notificationAPI.getNotifications();

// Mark all as seen
const response = await notificationAPI.markAllSeen();

// Send notification (admin)
const response = await notificationAPI.sendNotification({
  userId: "user123",
  message: "Your speed limit exceeded!"
});
```

## 🔄 Token Management

The system automatically handles JWT tokens using AsyncStorage:

```typescript
// Set tokens after login/signup
await tokenManager.setTokens(accessToken, refreshToken);

// Get tokens
const { token, refreshToken } = await tokenManager.getTokens();

// Clear tokens on logout
await tokenManager.clearTokens();
```

## 🛠️ Usage Examples

### 1. Login Flow
```typescript
import { authAPI, tokenManager } from './services/api';

const handleLogin = async (email: string, password: string) => {
  try {
    const response = await authAPI.login({ email, password });
    
    // Store tokens
    await tokenManager.setTokens(response.accessToken, response.refreshToken);
    await tokenManager.setUser(response.user);
    
    return response;
  } catch (error) {
    console.error('Login failed:', error.message);
    throw error;
  }
};
```

### 2. Profile Update
```typescript
const handleProfileUpdate = async (profileData: any) => {
  try {
    const response = await authAPI.updateProfile(profileData);
    return response;
  } catch (error) {
    console.error('Profile update failed:', error.message);
    throw error;
  }
};
```

### 3. SOS Alert
```typescript
const handleSOS = async (latitude: number, longitude: number) => {
  try {
    const user = await tokenManager.getUser();
    if (!user) throw new Error('User not logged in');
    
    const response = await authAPI.sendSOS({
      userId: user.id,
      latitude,
      longitude
    });
    
    return response;
  } catch (error) {
    console.error('SOS failed:', error.message);
    throw error;
  }
};
```

## 📱 Component Integration

### Settings Screen Integration
```typescript
// In settings.tsx, you can now use:
import { authAPI } from '../services/api';

// Get profile data
const profileData = await authAPI.getProfile();

// Update profile
const updateProfile = async (updatedData: any) => {
  try {
    const response = await authAPI.updateProfile(updatedData);
    // Handle success
  } catch (error) {
    // Handle error
  }
};
```

### OTP Verification Integration
```typescript
// In otp-verification.tsx
import { authAPI, tokenManager } from '../services/api';

const verifyOTP = async (email: string, otp: string) => {
  try {
    const response = await authAPI.verifyOTP({ email, otp });
    await tokenManager.setTokens(response.accessToken, response.refreshToken);
    await tokenManager.setUser(response.user);
    return response;
  } catch (error) {
    throw error;
  }
};
```

## ⚠️ Error Handling

All API calls include proper error handling. Common error responses:

```typescript
// Example error handling
try {
  const response = await authAPI.login(credentials);
} catch (error) {
  if (error.message === 'Invalid credentials') {
    // Show invalid credentials message
  } else {
    // Show general error message
  }
}
```

## 🧪 Testing the Connection

### 1. Start Backend Server
```bash
cd Backend
npm start
```

### 2. Test Connection
```typescript
// Simple test
const testConnection = async () => {
  try {
    const response = await fetch('http://localhost:5000');
    const data = await response.json();
    console.log('Backend connected:', data.message);
  } catch (error) {
    console.error('Backend connection failed:', error);
  }
};
```

## 🔧 Troubleshooting

### Common Issues

1. **CORS Issues**: Backend is configured for development CORS
2. **Network Issues**: Ensure backend is running on localhost:5000
3. **Token Issues**: Tokens are automatically managed via AsyncStorage
4. **API Errors**: Check console for detailed error messages

### Backend Health Check
```bash
curl http://localhost:5000
# Should return: {"message":"BatterTrack Backend API is running!"}
```

## ✅ Next Steps

1. **Test Authentication Flow**: Try signup/login with real backend
2. **Test Profile Updates**: Update user profile via settings screen
3. **Test SOS Features**: Send test SOS alerts
4. **Test Notifications**: Check notification functionality
5. **Handle Loading States**: Add loading indicators for API calls
6. **Add Error Boundaries**: Implement proper error handling UI

Your frontend is now fully connected to the backend API! All endpoints from the API documentation are now available for use in your React Native application.
