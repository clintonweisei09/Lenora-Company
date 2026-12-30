import { useState, useRef, useCallback } from 'react';
import { Upload, X, Loader2, Plus } from 'lucide-react';
import { uploadImage } from '@/lib/uploads';
import { cn } from '@/lib/utils';

interface MultiImageUploadProps {
  value: string[];
  onChange: (urls: string[]) => void;
  label?: string;
  folder?: string;
}

export function MultiImageUpload({ value, onChange, label, folder = 'gallery' }: MultiImageUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFiles = useCallback(async (files: FileList) => {
    setUploading(true);
    setError('');
    try {
      const urls: string[] = [];
      for (const file of Array.from(files)) {
        const url = await uploadImage(file, folder);
        urls.push(url);
      }
      onChange([...value, ...urls]);
    } catch (e: any) {
      setError(e.message || 'Upload failed.');
    } finally {
      setUploading(false);
    }
  }, [folder, value, onChange]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files.length) handleFiles(e.dataTransfer.files);
  }, [handleFiles]);

  const removeAt = (index: number) => {
    onChange(value.filter((_, i) => i !== index));
  };

  return (
    <div>
      {label && (
        <label className="mb-1.5 block text-sm font-medium text-navy-800 dark:text-slate-200">{label}</label>
      )}

      {value.length > 0 && (
        <div className="mb-3 grid grid-cols-3 sm:grid-cols-4 gap-2">
          {value.map((url, i) => (
            <div key={i} className="group relative aspect-square rounded-lg overflow-hidden border border-slate-200 dark:border-navy-700">
              <img src={url} alt={`Image ${i + 1}`} className="h-full w-full object-cover" />
              <button
                type="button"
                onClick={() => removeAt(i)}
                className="absolute top-1 right-1 rounded-full bg-red-500/90 p-1 text-white opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X size={12} />
              </button>
              <span className="absolute bottom-1 left-1 rounded bg-navy-950/70 px-1.5 py-0.5 text-xs text-white">{i + 1}</span>
            </div>
          ))}
        </div>
      )}

      <div
        onDrop={handleDrop}
        onDragOver={(e) => e.preventDefault()}
        onClick={() => inputRef.current?.click()}
        className={cn(
          'flex flex-col items-center justify-center rounded-xl border-2 border-dashed cursor-pointer transition-colors p-6',
          uploading
            ? 'border-gold-400 bg-gold-400/5'
            : 'border-slate-300 dark:border-navy-700 hover:border-gold-400 hover:bg-gold-400/5'
        )}
      >
        {uploading ? (
          <>
            <Loader2 size={24} className="animate-spin text-gold-500" />
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Uploading...</p>
          </>
        ) : (
          <>
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gold-400/10 text-gold-500">
              <Plus size={20} />
            </div>
            <p className="mt-2 text-sm font-medium text-navy-800 dark:text-slate-200">Add photos</p>
            <p className="mt-0.5 text-xs text-slate-400">Click or drag multiple files — max 10 MB each</p>
          </>
        )}
      </div>

      {error && <p className="mt-2 text-xs text-red-500">{error}</p>}

      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml"
        multiple
        onChange={(e) => e.target.files && handleFiles(e.target.files)}
        className="hidden"
      />
    </div>
  );
}
