# API Service Documentation

## Tổng quan

API Service được thiết kế để quản lý tất cả các kết nối API trong dự án, bao gồm:
- AI Image Detector API
- File upload và validation
- Error handling và retry logic

## Cấu trúc thư mục

```
src/
├── services/
│   ├── api.js              # Main API service class
│   └── README.md           # This file
├── config/
│   └── apiConfig.js        # API configuration và constants
└── hooks/
    └── useApi.js           # React hooks cho API operations
```

## Sử dụng cơ bản

### 1. Import API Service

```javascript
import apiService from '../services/api';
import { useApi } from '../hooks/useApi';
```

### 2. Sử dụng trong React Component

```javascript
import React from 'react';
import { useApi } from '../hooks/useApi';

const MyComponent = () => {
    const {
        loading,
        error,
        progress,
        predictImage,
        clearError
    } = useApi();

    const handleFileUpload = async (file) => {
        const result = await predictImage(file);
        
        if (result) {
            console.log('AI detection completed:', result);
        }
    };

    return (
        <div>
            {loading && <div>Processing... {progress}%</div>}
            {error && <div>Error: {error}</div>}
            {/* Your component content */}
        </div>
    );
};
```

## API Methods

### AI Image Detector Operations

#### `predictImage(file)`
Phân tích ảnh để xác định ảnh thật hay AI-generated.

```javascript
const result = await apiService.predictImage(imageFile);
// Returns: {
//   prediction: "real" | "fake",
//   confidence: { real: 0.8, fake: 0.2 },
//   predicted_class: 0,
//   confidence_score: 0.8,
//   filename: "image.jpg",
//   file_size: 1024,
//   image_dimensions: [800, 600]
// }
```

#### `checkDetectorHealth()`
Kiểm tra trạng thái của AI detector.

```javascript
const health = await apiService.checkDetectorHealth();
// Returns: { status: "healthy", model_loaded: true }
```

#### `getDetectorInfo()`
Lấy thông tin về AI detector API.

```javascript
const info = await apiService.getDetectorInfo();
// Returns: {
//   message: "AI Image Detector API",
//   version: "1.0.0",
//   description: "...",
//   endpoints: { ... }
// }
```



## React Hooks

### `useApi()`

Hook chính để sử dụng API trong React components.

**State:**
- `loading`: Boolean - trạng thái đang xử lý
- `error`: String - thông báo lỗi
- `progress`: Number - tiến độ xử lý (0-100)

**Methods:**
- `predictImage(file)`: Phân tích ảnh AI/Real
- `checkDetectorHealth()`: Kiểm tra trạng thái AI detector
- `getDetectorInfo()`: Lấy thông tin AI detector
- `checkApiHealth()`: Kiểm tra sức khỏe API
- `getApiInfo()`: Lấy thông tin API
- `clearError()`: Xóa lỗi
- `cancelOperation()`: Hủy operation hiện tại
- `reset()`: Reset state

### `useFileValidation()`

Hook để validate file upload.

```javascript
const { fileError, validateFile, clearFileError } = useFileValidation();

const handleFileSelect = (file) => {
    if (validateFile(file)) {
        // File hợp lệ, tiếp tục xử lý
    }
};
```

## Configuration

### API Endpoints

Các endpoint được cấu hình trong `apiConfig.js`:

```javascript
ENDPOINTS: {
    AI_DETECTOR: {
        PREDICT: '/predict',
        HEALTH: '/health',
        ROOT: '/'
    }
}
```

### Environment Configuration

```javascript
BASE_URLS: {
    development: 'http://localhost:8000', // AI Detector
    production: 'https://your-production-api.com',
    staging: 'https://your-staging-api.com'
}
```

### File Upload Settings

```javascript
UPLOAD: {
    MAX_FILE_SIZE: 50 * 1024 * 1024, // 50MB
    ALLOWED_IMAGE_TYPES: ['image/jpeg', 'image/png', 'image/webp'],
    ALLOWED_VIDEO_TYPES: ['video/mp4', 'video/avi', 'video/mov', 'video/webm']
}
```

## Error Handling

API Service có hệ thống error handling tích hợp:

1. **Network Errors**: Tự động retry với exponential backoff
2. **Timeout Errors**: Có thể cấu hình timeout cho từng request
3. **File Validation**: Kiểm tra type và size trước khi upload
4. **User-friendly Messages**: Thông báo lỗi bằng tiếng Việt

## Retry Logic

Mặc định retry 3 lần với delay 1 giây:

```javascript
const result = await withRetry(() => apiService.processFaceSwap(file));
```

## Best Practices

1. **Luôn sử dụng hooks trong React components**:
   ```javascript
   const { predictImage, loading, error } = useApi();
   ```

2. **Validate file trước khi upload**:
   ```javascript
   const { validateFile } = useFileValidation();
   if (validateFile(file)) {
       // Process file
   }
   ```

3. **Handle errors gracefully**:
   ```javascript
   if (error) {
       return <div className="error">{error}</div>;
   }
   ```

4. **Show loading states**:
   ```javascript
   if (loading) {
       return <div>Processing... {progress}%</div>;
   }
   ```

5. **Clean up on component unmount**:
   ```javascript
   useEffect(() => {
       return () => {
           reset(); // Clean up API state
       };
   }, []);
   ```

## Troubleshooting

### Common Issues

1. **CORS Error**: Đảm bảo API server cho phép CORS
2. **Timeout Error**: Tăng timeout trong config nếu cần
3. **File Size Error**: Kiểm tra kích thước file (max 50MB)
4. **Network Error**: Kiểm tra kết nối mạng và URL API

### Debug Mode

Để debug, thêm console.log trong API calls:

```javascript
const result = await apiService.predictImage(file);
console.log('API Response:', result);
```
