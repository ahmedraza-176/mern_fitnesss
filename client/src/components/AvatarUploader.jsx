import { useRef, useState } from 'react';
import { Camera } from 'lucide-react';
import api, { assetUrl, uploadImage, errorMessage } from '../lib/api.js';
import { useToast } from '../context/ToastContext.jsx';

const MAX_SIZE_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

export default function AvatarUploader({ pictureUrl, fallbackInitial, onUploaded, size = 96 }) {
  const toast = useToast();
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);

  const pickFile = () => inputRef.current?.click();

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!ALLOWED_TYPES.includes(file.type)) return toast.error('Please choose a JPEG, PNG, WebP or GIF image.');
    if (file.size > MAX_SIZE_BYTES) return toast.error('That image is too large. The maximum size is 5MB.');

    setUploading(true);
    try {
      const data = await uploadImage('/profile/picture', file);
      onUploaded(data.user);
      toast.success('Profile picture updated.');
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setUploading(false);
    }
  };

  const removePhoto = async () => {
    setUploading(true);
    try {
      const { data } = await api.delete('/profile/picture');
      onUploaded(data.user);
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setUploading(false);
    }
  };

  return (
    <div>
      <div className="avatar-picker" style={{ width: size, height: size }}>
        <div className="avatar-picker-circle" style={{ width: size, height: size }}>
          {pictureUrl ? <img src={assetUrl(pictureUrl)} alt="" /> : fallbackInitial}
        </div>
        <button type="button" className="avatar-picker-camera" onClick={pickFile} disabled={uploading} aria-label="Change profile picture">
          <Camera size={14} />
        </button>
        <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={handleFile} />
      </div>
      {pictureUrl && (
        <button type="button" className="text-link avatar-picker-remove" onClick={removePhoto} disabled={uploading} style={{ background: 'none', border: 0, cursor: 'pointer', color: 'var(--danger)' }}>
          Remove photo
        </button>
      )}
    </div>
  );
}
