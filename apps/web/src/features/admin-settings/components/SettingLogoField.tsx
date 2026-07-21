import { useRef } from 'react';
import { Button, Text, Input, cn } from '@learnverse/ui';
import { ImagePlus, Trash2 } from 'lucide-react';

export interface SettingLogoFieldProps {
  label?: string;
  logoUrl: string | null;
  onChange: (url: string | null) => void;
  hint?: string;
}

/** Logo URL + local file upload preview for platform branding. */
export function SettingLogoField({
  label = 'Logo',
  logoUrl,
  onChange,
  hint = 'Upload a square PNG or SVG, or paste an image URL.',
}: SettingLogoFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const onFile = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') onChange(reader.result);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-3">
      <Text size="sm" className="font-medium text-foreground">
        {label}
      </Text>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        <div
          className={cn(
            'flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-dashed border-border bg-background-subtle',
          )}
        >
          {logoUrl ? (
            <img src={logoUrl} alt="Platform logo preview" className="h-full w-full object-contain p-2" />
          ) : (
            <ImagePlus className="h-7 w-7 text-foreground-muted" aria-hidden />
          )}
        </div>
        <div className="min-w-0 flex-1 space-y-3">
          <Input
            label="Logo URL"
            value={logoUrl?.startsWith('data:') ? '' : (logoUrl ?? '')}
            placeholder="https://cdn.example.com/logo.svg"
            onChange={(event) => onChange(event.target.value.trim() || null)}
          />
          <div className="flex flex-wrap gap-2">
            <input
              ref={inputRef}
              type="file"
              accept="image/png,image/jpeg,image/svg+xml,image/webp"
              className="sr-only"
              onChange={(event) => onFile(event.target.files?.[0])}
            />
            <Button type="button" variant="outline" size="sm" onClick={() => inputRef.current?.click()}>
              <ImagePlus className="h-3.5 w-3.5" />
              <span className="ml-1.5">Upload</span>
            </Button>
            {logoUrl ? (
              <Button type="button" variant="ghost" size="sm" onClick={() => onChange(null)}>
                <Trash2 className="h-3.5 w-3.5" />
                <span className="ml-1.5">Remove</span>
              </Button>
            ) : null}
          </div>
          <Text size="caption" className="text-foreground-muted">
            {hint}
          </Text>
        </div>
      </div>
    </div>
  );
}
