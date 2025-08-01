# Backend API Documentation

## Base URL
- **Development**: `http://localhost:5000`
- **Production**: `http://192.168.0.33:5000`

## Authentication
Most endpoints require JWT authentication. Include the token in the Authorization header:
```
Authorization: Bearer <your-jwt-token>
```

---

## Authentication Endpoints

### 1. User Registration
**Endpoint**: `POST /api/signup`

**Request Body**:
```json
{
  "userName": "string",
  "email": "string",
  "password": "string"
}
```

**Response**:
```json
{
  "message": "OTP sent to your email. Please verify to complete registration."
}
```

**Validation Rules**:
- `userName`: Required
- `email`: Required, must be valid email format
- `password`: Required, minimum 6 characters

---

### 2. Verify OTP
**Endpoint**: `POST /api/verify-otp`

**Request Body**:
```json
{
  "email": "string",
  "otp": "string"
}
```

**Response**:
```json
{
  "message": "Email verified and registration complete.",
  "accessToken": "string",
  "refreshToken": "string",
  "user": {
    "id": "string",
    "userName": "string",
    "email": "string"
  }
}
```

---

### 3. User Login
**Endpoint**: `POST /api/login`

**Request Body**:
```json
{
  "email": "string",
  "password": "string"
}
```

**Response**:
```json
{
  "accessToken": "string",
  "refreshToken": "string",
  "user": {
    "id": "string",
    "userName": "string",
    "email": "string"
  }
}
```

**Error Response**:
```json
{
  "message": "Invalid credentials"
}
```

---

### 4. Refresh Token
**Endpoint**: `POST /api/refresh-token`

**Request Body**:
```json
{
  "refreshToken": "string"
}
```

**Response**:
```json
{
  "accessToken": "string",
  "user": {
    "id": "string",
    "userName": "string",
    "email": "string"
  }
}
```

---

### 5. User Logout
**Endpoint**: `POST /api/logout`

**Headers**: None required

**Response**:
```json
{
  "message": "Logged out successfully"
}
```

---

## Profile Management Endpoints

### 6. Get User Profile
**Endpoint**: `GET /api/profile`

**Headers**: 
```
Authorization: Bearer <token>
```

**Response**:
```json
{
  "data": {
    "name": "string",
    "email": "string",
    "phone": "string",
    "vehicleNumber": "string",
    "emergencyContact": "string"
  }
}
```

---

### 7. Update User Profile
**Endpoint**: `PUT /api/profile`

**Headers**: 
```
Authorization: Bearer <token>
```

**Request Body**:
```json
{
  "name": "string (optional)",
  "email": "string (optional)",
  "phone": "string (optional)",
  "vehicleNumber": "string (optional)",
  "emergencyContact": "string (optional)"
}
```

**Response**:
```json
{
  "message": "Profile updated successfully",
  "data": {
    "name": "string",
    "email": "string",
    "phone": "string",
    "vehicleNumber": "string",
    "emergencyContact": "string"
  }
}
```

---

### 8. Delete User Account
**Endpoint**: `DELETE /api/account`

**Headers**: 
```
Authorization: Bearer <token>
```

**Request Body**:
```json
{
  "password": "string"
}
```

**Response**:
```json
{
  "success": true,
  "message": "Account deleted successfully"
}
```

---

### 9. Select Mode
**Endpoint**: `POST /api/select-mode`

**Headers**: 
```
Authorization: Bearer <token>
```

**Request Body**:
```json
{
  "mode": "sweet" | "street"
}
```

**Response**:
```json
{
  "message": "Mode set to <mode>"
}
```

---

## SOS Endpoints

### 10. Send SOS Alert
**Endpoint**: `POST /api/send-sos`

**Request Body**:
```json
{
  "userId": "string",
  "latitude": "number",
  "longitude": "number"
}
```

**Response**:
```json
{
  "success": true,
  "message": "SOS sent to X hospital(s)",
  "hospitals": ["hospital1", "hospital2"]
}
```

---

### 11. Test SOS with Media
**Endpoint**: `POST /api/test-sos`

**Headers**: 
```
Authorization: Bearer <token>
```

**Content-Type**: `multipart/form-data`

**Form Data**:
- `latitude`: string (required)
- `longitude`: string (required)
- `media`: file (optional)

**Response**:
```json
{
  "success": true,
  "message": "Test SOS with image sent to your WhatsApp"
}
```

---

### 12. Send Self-Help SOS
**Endpoint**: `POST /api/self-help-sos`

**Headers**: 
```
Authorization: Bearer <token>
```

**Content-Type**: `multipart/form-data`

**Form Data**:
- `location[lat]`: number (required)
- `location[lng]`: number (required)
- `media`: file (optional)

**Response**:
```json
{
  "success": true,
  "message": "SOS sent to X hospital(s)",
  "hospitals": ["hospital1", "hospital2"],
  "medicals": [...]
}
```

---

### 13. Send Other-Help SOS
**Endpoint**: `POST /api/other-help-sos`

**Headers**: 
```
Authorization: Bearer <token>
```

**Content-Type**: `multipart/form-data`

**Form Data**:
- `name`: string (required)
- `phone`: string (optional)
- `location[lat]`: number (required)
- `location[lng]`: number (required)
- `media`: file (optional)

**Response**:
```json
{
  "success": true,
  "message": "SOS sent to X hospital(s)",
  "hospitals": ["hospital1", "hospital2"],
  "medicals": [...]
}
```

---

## Notification Endpoints

### 14. Get User Notifications
**Endpoint**: `GET /api/notifications/`

**Headers**: 
```
Authorization: Bearer <token>
```

**Response**:
```json
[
  {
    "_id": "string",
    "userId": "string",
    "message": "string",
    "seen": false,
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  }
]
```

---

### 15. Mark All Notifications as Seen
**Endpoint**: `PUT /api/notifications/mark-seen`

**Headers**: 
```
Authorization: Bearer <token>
```

**Response**:
```json
{
  "message": "All marked as seen"
}
```

---

### 16. Send Notification (Admin)
**Endpoint**: `POST /api/notifications/send`

**Request Body**:
```json
{
  "userId": "string",
  "message": "string"
}
```

**Response**:
```json
{
  "message": "Notification sent"
}
```

---

## Health Check

### 17. Health Check
**Endpoint**: `GET /`

**Response**:
```json
{
  "message": "BatterTrack Backend API is running!"
}
```

---

## Error Responses

### Standard Error Format
```json
{
  "message": "Error description",
  "error": "Detailed error message (if applicable)"
}
```

### Common HTTP Status Codes
- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `500` - Internal Server Error

---

## Environment Variables Required
```bash
PORT=5000
JWT_SECRET=your-jwt-secret
JWT_REFRESH_SECRET=your-refresh-secret
GOOGLE_MAPS_API_KEY=your-google-maps-api-key
MY_WHATSAPP_TO=your-whatsapp-number
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-email-password
MONGODB_URI=your-mongodb-connection-string
```
