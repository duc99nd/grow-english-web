'use client';

import { apiFetch } from '@/lib/api-client';
import { Progress, cn } from '@english-learning/ui';
import { AlertCircle, Upload } from 'lucide-react';
import { useCallback, useState } from 'react';

interface CloudinaryUploadWidgetProps {
  onUploadSuccess: (result: {
    publicId: string;
    url: string;
    duration: number;
    thumbnailUrl: string;
  }) => void;
  folder?: string;
}

interface UploadSignature {
  signature: string;
  timestamp: number;
  cloudName: string;
  apiKey: string;
  folder: string;
}

export function CloudinaryUploadWidget({
  onUploadSuccess,
  folder: _folder = 'english-learning',
}: CloudinaryUploadWidgetProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const handleFileSelect = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      if (!file.type.startsWith('video/')) {
        setError('Please select a video file');
        return;
      }

      setIsUploading(true);
      setProgress(0);
      setError(null);

      try {
        // 1. Get signature from backend
        const signatureData = await apiFetch<UploadSignature>('/courses/admin/upload-signature', {
          method: 'POST',
        });

        // 2. Upload to Cloudinary
        const formData = new FormData();
        formData.append('file', file);
        formData.append('api_key', signatureData.apiKey);
        formData.append('timestamp', signatureData.timestamp.toString());
        formData.append('signature', signatureData.signature);
        formData.append('folder', signatureData.folder);
        formData.append('resource_type', 'video');

        const xhr = new XMLHttpRequest();

        xhr.upload.onprogress = (event) => {
          if (event.lengthComputable) {
            const percentComplete = (event.loaded / event.total) * 100;
            setProgress(Math.round(percentComplete));
          }
        };

        xhr.onload = () => {
          if (xhr.status === 200) {
            const response = JSON.parse(xhr.responseText);
            onUploadSuccess({
              publicId: response.public_id,
              url: response.secure_url,
              duration: response.duration,
              thumbnailUrl: response.secure_url.replace(/\.[^/.]+$/, '.jpg'),
            });
            setIsUploading(false);
          } else {
            setError('Upload failed');
            setIsUploading(false);
          }
        };

        xhr.onerror = () => {
          setError('Upload failed');
          setIsUploading(false);
        };

        xhr.open('POST', `https://api.cloudinary.com/v1_1/${signatureData.cloudName}/video/upload`);
        xhr.send(formData);
      } catch (err) {
        console.error(err);
        setError('Failed to start upload');
        setIsUploading(false);
      }
    },
    [onUploadSuccess]
  );

  return (
    <div className="w-full">
      <div className="border-2 border-dashed rounded-lg p-6 text-center hover:bg-muted/50 transition-colors">
        <input
          type="file"
          accept="video/*"
          className="hidden"
          id="video-upload"
          onChange={handleFileSelect}
          disabled={isUploading}
        />
        <label
          htmlFor="video-upload"
          className={cn(
            'flex flex-col items-center cursor-pointer',
            isUploading && 'cursor-not-allowed opacity-50'
          )}
        >
          <div className="p-3 bg-primary/10 rounded-full mb-3">
            <Upload className="w-6 h-6 text-primary" />
          </div>
          <p className="font-medium mb-1">
            {isUploading ? 'Uploading video...' : 'Click to upload video'}
          </p>
          <p className="text-xs text-muted-foreground">MP4, WebM up to 100MB</p>
        </label>
      </div>

      {isUploading && (
        <div className="mt-4 space-y-2">
          <div className="flex justify-between text-xs">
            <span>Uploading...</span>
            <span>{progress}%</span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>
      )}

      {error && (
        <div className="mt-4 p-3 bg-destructive/10 text-destructive rounded-md flex items-center gap-2 text-sm">
          <AlertCircle className="w-4 h-4" />
          {error}
        </div>
      )}
    </div>
  );
}
