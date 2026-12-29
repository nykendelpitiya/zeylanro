'use client';

import { useRef, useState, type ChangeEvent } from 'react';
import { ImageIcon, Loader2, Trash2, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface CmsImageUploadFieldProps {
  label: string;
  hint?: string;
  folder: 'destinations' | 'heroes' | 'nearby' | 'packages' | 'fleet' | 'drivers' | 'guides';
  value: string;
  onChange: (url: string) => void;
  compact?: boolean;
}

/**
 * Reusable Admin Portal "Choose File" image uploader with live preview.
 * Uploads securely via POST /api/admin/upload and returns the saved public image path.
 */
export function CmsImageUploadField({
  label,
  hint,
  folder,
  value,
  onChange,
  compact = false,
}: CmsImageUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('folder', folder);

      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        body: formData,
      });

      const payload = (await res.json().catch(() => null)) as
        | { success: true; data: { url: string } }
        | { success: false; error?: { message?: string } }
        | null;

      if (!res.ok || !payload || !payload.success) {
        setError(
          payload && !payload.success && payload.error?.message
            ? payload.error.message
            : 'Upload failed. Please try another image.'
        );
        return;
      }

      onChange(payload.data.url);
    } catch {
      setError('Network error while uploading image.');
    } finally {
      setIsUploading(false);
      if (inputRef.current) {
        inputRef.current.value = '';
      }
    }
  };

  const fileName = value ? value.split('/').pop() : null;

  return (
    <div>
      <label className="mb-1 block text-xs font-semibold text-foreground">
        {label}
      </label>

      <div className="flex flex-wrap items-center gap-3 border border-input bg-background p-2.5">
        {/* Live Thumbnail Preview */}
        <div
          className={
            compact
              ? 'relative flex h-10 w-14 shrink-0 items-center justify-center overflow-hidden border border-border bg-muted'
              : 'relative flex h-14 w-20 shrink-0 items-center justify-center overflow-hidden border border-border bg-muted'
          }
        >
          {value ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={value}
              alt={label}
              className="h-full w-full object-cover"
            />
          ) : (
            <ImageIcon className="size-4 text-muted-foreground/60" />
          )}
        </div>

        {/* Choose File Button + Status */}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={inputRef}
              type="file"
              accept="image/webp,image/jpeg,image/png,image/avif"
              onChange={handleFileChange}
              className="hidden"
            />
            <Button
              type="button"
              variant="outline"
              disabled={isUploading}
              onClick={() => inputRef.current?.click()}
              className="h-8 cursor-pointer rounded-none border-brand/40 px-3 text-xs font-semibold text-brand hover:bg-brand hover:text-white dark:border-[#f5c542]/40 dark:text-[#fce7a2]"
            >
              {isUploading ? (
                <>
                  <Loader2 className="mr-1.5 size-3.5 animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <Upload className="mr-1.5 size-3.5" />
                  Choose File
                </>
              )}
            </Button>

            {value && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={isUploading}
                onClick={() => onChange('')}
                className="h-8 cursor-pointer rounded-none px-2 text-xs text-muted-foreground hover:text-destructive"
              >
                <Trash2 className="mr-1 size-3.5" />
                Remove
              </Button>
            )}
          </div>

          <p className="mt-1 truncate text-[11px] text-muted-foreground">
            {fileName ? `Selected: ${fileName}` : hint ?? 'WebP, JPG, PNG or AVIF (max 5 MB)'}
          </p>
        </div>
      </div>

      {error && <p className="mt-1 text-xs text-destructive">{error}</p>}
    </div>
  );
}
