# Frontend-Backend Integration Guide

## ✅ Integration Complete

Your frontend is now fully connected to the backend API according to the documentation. Here's what's been implemented:

## 📁 Updated Files

### 1. **API Service Files**
- `services/api.ts` - TypeScript version with all endpoints
- `services/api.js` - JavaScript version with all endpoints

### 2. **New Hook**
- `hooks/useSpeedDetection.ts` - React hook for speed detection

### 3. **Updated Screen**
- `app/(screens)/call-detection.tsx` - Integrated with backend API

## 🚀 How to Use

### Authentication API
```typescript
import { authAPI } from '../services/api';

// Sign up
const result = await authAPI.signup({
  username: 'JohnDoe',
  email: 'john@example.com',
  password: 'securepassword'
});

// Login
const { accessToken, refreshToken, user } = await authAPI.login({
  email: 'john@example.com',
  password: 'securepassword'
});

// Get profile
const profile = await authAPI.getProfile();

// Update profile
await authAPI.updateProfile({
  name: 'John Doe',
  phone: '+1234567890',
  vehicleNumber: 'ABC123',
  emergencyContact: '+0987654321'
});
```

### Speed Detection API
```typescript
import { useSpeedDetection } from '../hooks/useSpeedDetection';

// In your component
const { 
  currentSpeed, 
  speedData, 
  isActive, 
  error,
  startMonitoring, 
  stopMonitoring 
} = useSpeedDetection({
  userId: 'actual-user-id',
  enabled: true,
  updateInterval: 2000
});

// Or use direct API calls
import { speedAPI } from '../services/api';

// Detect speed
const speedResult = await speedAPI.detectSpeed({
  userId: 'user-id',
  latitude: 37.7749,
  longitude: -122.4194,
  timestamp: new Date().toISOString(),
  accuracy: 10.5
});

// Get current speed
const currentSpeed = await speedAPI.getCurrentSpeed('user-id');

// Stop session
const sessionSummary = await speedAPI.stopSession('user-id');
```

## 🔧 Environment Configuration

Add to your `.env` file:
```bash
EXPO_PUBLIC_API_URL=http://192.168.1.7:5000/api
```

## 📋 Available Endpoints

### Authentication (`/auth/*`)
- ✅ `POST /auth/signup`
- ✅ `POST /auth/verify-otp`
- ✅ `POST /auth/login`
- ✅ `POST /auth/refresh-token`
- ✅ `POST /auth/logout`
- ✅ `GET /auth/profile`
- ✅ `PUT /auth/profile`
- ✅ `DELETE /auth/account`

### Speed Detection (`/speed/*`)
- ✅ `POST /speed/detect-speed`
- ✅ `GET /speed/current-speed/:userId`
- ✅ `POST /speed/stop-session`

## 🔄 Token Management

The API service includes automatic token refresh and management:

```typescript
import { tokenManager } from '../services/api';

// Set tokens after login
await tokenManager.setTokens(accessToken, refreshToken);

// Get current user
const user = await tokenManager.getUser();

// Clear tokens on logout
await tokenManager.clearTokens();
```

## 🧪 Testing Integration

### Test Speed Detection
```typescript
// In your component
const SpeedTest = () => {
  const [speed, setSpeed] = useState(0);
  
  const testSpeed = async () => {
    try {
      const result = await speedAPI.detectSpeed({
        userId: 'test-user',
        latitude: 37.7749,
        longitude: -122.4194,
        timestamp: new Date().toISOString()
      });
      setSpeed(result.speed);
    } catch (error) {
      console.error('Speed test failed:', error);
    }
  };
  
  return <Button title="Test Speed" onPress={testSpeed} />;
};
```

## 🚨 Error Handling

All API calls include proper error handling:
- Network errors
- Authentication failures
- Validation errors
- Server errors

The services automatically retry token refresh and handle authentication state changes.
