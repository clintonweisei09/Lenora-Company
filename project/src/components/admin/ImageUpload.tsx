import { useState, useRef, useCallback } from 'react';
import { Upload, X, Loader2, Image as ImageIcon, Link as LinkIcon } from 'lucide-react';
import { uploadImage } from '@/lib/uploads';
import { cn } from '@/lib/utils';

interface ImageUploadProps {
  value: string;
  onChange: (url: string) => void;
  label?: string;
  required?: boolean;
  folder?: string;
}

export function ImageUpload({ value, onChange, label, required, folder = 'uploads' }: ImageUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [urlDraft, setUrlDraft] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(async (file: File) => {
    setUploading(true);
    setError('');
    try {
      const url = await uploadImage(file, folder);
      onChange(url);
    } catch (e: any) {
      setError(e.message || 'Upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  }, [folder, onChange]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }, [handleFile]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  return (
    <div>
      {label && (
        <label className="mb-1.5 block text-sm font-medium text-navy-800 dark:text-slate-200">
          {label}{required && <span className="text-gold-500"> *</span>}
        </label>
      )}

      {value ? (
        <div className="relative group rounded-xl overflow-hidden border border-slate-200 dark:border-navy-700">
          <img src={value} alt="Preview" className="h-40 w-full object-cover" />
          <div className="absolute inset-0 bg-navy-950/0 group-hover:bg-navy-950/40 transition-colors flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="rounded-lg bg-white/90 px-3 py-1.5 text-xs font-medium text-navy-900 hover:bg-white"
            >
              Replace
            </button>
            <button
              type="button"
              onClick={() => onChange('')}
              className="rounded-lg bg-red-500/90 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-500"
            >
              Remove
            </button>
          </div>
        </div>
      ) : (
        <div
          onDrop={handleDrop}
          onDragOver={(e) => e.preventDefault()}
          onClick={() => inputRef.current?.click()}
          className={cn(
            'flex flex-col items-center justify-center rounded-xl border-2 border-dashed cursor-pointer transition-colors p-8',
            uploading
              ? 'border-gold-400 bg-gold-400/5'
              : 'border-slate-300 dark:border-navy-700 hover:border-gold-400 hover:bg-gold-400/5'
          )}
        >
          {uploading ? (
            <>
              <Loader2 size={28} className="animate-spin text-gold-500" />
              <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">Uploading...</p>
            </>
          ) : (
            <>
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gold-400/10 text-gold-500">
                <Upload size={22} />
              </div>
              <p className="mt-3 text-sm font-medium text-navy-800 dark:text-slate-200">
                Click to upload or drag & drop
              </p>
              <p className="mt-1 text-xs text-slate-400">PNG, JPG, WebP — max 10 MB</p>
            </>
          )}
        </div>
      )}

      {/* Toggle to URL input */}
      {!value && (
        <div className="mt-2">
          {showUrlInput ? (
            <div className="flex gap-2">
              <input
                type="url"
                value={urlDraft}
                onChange={(e) => setUrlDraft(e.target.value)}
                placeholder="https://example.com/image.jpg"
                className="flex-1 rounded-lg border border-slate-300 dark:border-navy-700 bg-slate-50 dark:bg-navy-900 px-3 py-2 text-sm focus:border-gold-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => { if (urlDraft) { onChange(urlDraft); setUrlDraft(''); setShowUrlInput(false); } }}
                className="rounded-lg bg-gold-400 px-3 py-2 text-xs font-medium text-navy-950 hover:bg-gold-300"
              >
                Use URL
              </button>
              <button
                type="button"
                onClick={() => setShowUrlInput(false)}
                className="rounded-lg p-2 text-slate-400 hover:text-slate-600"
              >
                <X size={16} />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setShowUrlInput(true)}
              className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-gold-500"
            >
              <LinkIcon size={13} /> Or paste an image URL instead
            </button>
          )}
        </div>
      )}

      {error && <p className="mt-2 text-xs text-red-500">{error}</p>}

      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml"
        onChange={handleInputChange}
        className="hidden"
      />
    </div>
  );
}
