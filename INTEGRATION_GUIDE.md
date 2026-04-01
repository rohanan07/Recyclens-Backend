# Image Upload & AI Integration Guide

## Setup Instructions

### 1. Environment Variables
Create a `.env` file with the following variables:
```bash
# Copy from env.example and fill in your values
MONGO_URI=mongodb://localhost:27017/recyclens
JWT_SECRET=your-super-secret-jwt-key-here
AI_VERIFICATION_URL=http://your-friend-ai-backend-url.com/api/verify
CLOUDINARY_CLOUD_NAME=your-cloudinary-cloud-name
CLOUDINARY_API_KEY=your-cloudinary-api-key
CLOUDINARY_API_SECRET=your-cloudinary-api-secret
NODE_ENV=development
PORT=3000
```

### 2. Cloudinary Setup
1. Sign up at https://cloudinary.com
2. Get your cloud name, API key, and API secret from the dashboard
3. Add them to your `.env` file

### 3. AI Backend Integration
Your friend's AI backend should expect:
```json
{
  "image_url": "https://res.cloudinary.com/your-cloud/image/upload/v1234567890/waste_1234567890_abc123def.jpg",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

And should return:
```json
{
  "authenticity": "real",
  "confidence_score": 0.95,
  "waste_type": "plastic"
}
```

## API Usage

### POST /api/reports/verify-image

**Supports TWO methods:**

#### Method 1: File Upload (multipart/form-data)
**Headers:**
- `Authorization: Bearer <your-jwt-token>`
- `Content-Type: multipart/form-data`

**Body:**
- `image`: Image file (max 5MB)

#### Method 2: Cloudinary URL (application/json)
**Headers:**
- `Authorization: Bearer <your-jwt-token>`
- `Content-Type: application/json`

**Body:**
```json
{
  "image_url": "https://res.cloudinary.com/your-cloud/image/upload/v1234567890/existing-image.jpg"
}
```

**Response (both methods):**
```json
{
  "verified": true,
  "wasteType": "plastic",
  "confidenceScore": 0.95,
  "imageUrl": "https://res.cloudinary.com/your-cloud/image/upload/v1234567890/waste_1234567890_abc123def.jpg"
}
```

## Android App Integration

### Method 1: File Upload (if you want backend to handle Cloudinary upload)
```kotlin
// Example using OkHttp
val requestBody = MultipartBody.Builder()
    .setType(MultipartBody.FORM)
    .addFormDataPart("image", "waste_image.jpg", 
        RequestBody.create("image/jpeg", imageFile))
    .build()

val request = Request.Builder()
    .url("http://your-backend-url:3000/api/reports/verify-image")
    .addHeader("Authorization", "Bearer $jwtToken")
    .post(requestBody)
    .build()
```

### Method 2: Cloudinary URL (if you upload to Cloudinary first)
```kotlin
// Example using OkHttp
val json = JSONObject().apply {
    put("image_url", cloudinaryUrl)
}

val requestBody = RequestBody.create(
    json.toString().toByteArray(),
    MediaType.parse("application/json")
)

val request = Request.Builder()
    .url("http://your-backend-url:3000/api/reports/verify-image")
    .addHeader("Authorization", "Bearer $jwtToken")
    .addHeader("Content-Type", "application/json")
    .post(requestBody)
    .build()
```

## Troubleshooting

1. **"No image file or URL provided"**: 
   - For file upload: Make sure your Android app is sending the image with the field name "image"
   - For URL method: Make sure you're sending `image_url` in JSON body
2. **Cloudinary upload fails**: Check your Cloudinary credentials in `.env` file
3. **AI service timeout**: Verify your friend's AI backend URL is correct and accessible
4. **Authentication errors**: Make sure you're sending a valid JWT token
5. **"Either image file or image_url is required"**: The backend now supports both methods - choose one
