# SafeEye Development Notes

## Quick Start

1. **Start MongoDB**:
   ```bash
   docker run -d -p 27017:27017 --name mongodb mongo:latest
   ```

2. **Start Backend** (in `backend/`):
   ```bash
   # Windows
   start.bat
   
   # Linux/Mac
   ./start.sh
   ```

3. **Start Frontend** (in `frontend/`):
   ```bash
   npm install
   npm run dev
   ```

4. **Access**: http://localhost:3000

## Optional: Enhanced AI Features

### DeepSORT Tracking
```bash
pip install deep-sort-realtime
```

### Person ReID (torchreid)
```bash
pip install torchreid
# Download OSNet model weights
```

### Better Theft Detection
Consider integrating:
- YOLOv8-pose for pose estimation
- Action recognition models (e.g., ST-GCN)
- Object interaction detection

## API Testing

```bash
# Health check
curl http://localhost:8000/health

# Upload video
curl -X POST http://localhost:8000/upload_video \
  -F "video=@test_video.mp4" \
  -F "photo=@suspect.jpg"

# Get results
curl http://localhost:8000/results/{job_id}
```

## Troubleshooting

1. **MongoDB connection error**: Ensure MongoDB is running on port 27017
2. **CUDA errors**: Install PyTorch with CUDA support if using GPU
3. **Video processing slow**: Consider using GPU or YOLOv8 smaller models
4. **CORS errors**: Check backend CORS settings in `main.py`

