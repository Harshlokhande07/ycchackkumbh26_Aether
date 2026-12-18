import { Upload, X } from 'lucide-react';
import { useState, type ChangeEvent } from 'react';

const MAX_FILE_BYTES = 2 * 1024 * 1024;
const ALLOWED_EXTENSIONS = ['.fasta', '.fa', '.fna', '.txt'];

function formatBytes(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes} B`;
  }
  return `${(bytes / 1024).toFixed(1)} KB`;
}

interface FastaInputProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  helperText?: string;
  placeholder?: string;
}

export function FastaInput({
  id,
  label,
  value,
  onChange,
  helperText = 'Accepted: .fasta, .fa, .fna, .txt (max 2 MB)',
  placeholder,
}: FastaInputProps) {
  const [fileMeta, setFileMeta] = useState<{ name: string; size: number } | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    const lower = file.name.toLowerCase();
    const validExt = ALLOWED_EXTENSIONS.some((ext) => lower.endsWith(ext));
    if (!validExt) {
      setFileError('Unsupported file type. Upload .fasta, .fa, .fna, or .txt.');
      return;
    }

    if (file.size > MAX_FILE_BYTES) {
      setFileError('File exceeds 2 MB limit.');
      return;
    }

    setFileError(null);
    setFileMeta({ name: file.name, size: file.size });
    const text = await file.text();
    onChange(text);
  };

  const handleClear = () => {
    setFileMeta(null);
    setFileError(null);
    onChange('');
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label htmlFor={id} className="text-sm font-medium text-ink">
          {label}
        </label>
        <div className="flex items-center gap-2">
          {(value.length > 0 || fileMeta) && (
            <button
              type="button"
              onClick={handleClear}
              aria-label={`Clear ${label}`}
              className="inline-flex items-center gap-1 rounded-full border border-line bg-canvas px-3 py-1 text-xs font-medium text-ink-secondary transition-colors duration-150 hover:bg-sand/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
            >
              <X className="h-3 w-3" />
              <span>Clear</span>
            </button>
          )}
          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-line bg-canvas px-3.5 py-1 text-xs font-medium text-ink transition-colors duration-150 hover:bg-sand/60 focus-within:ring-2 focus-within:ring-ink">
            <Upload className="h-3.5 w-3.5" />
            <span>Upload FASTA</span>
            <input
              type="file"
              accept=".fasta,.fa,.fna,.txt"
              onChange={(e) => {
                void handleFileChange(e);
              }}
              className="sr-only"
            />
          </label>
        </div>
      </div>

      <textarea
        id={id}
        rows={4}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder ?? '>species_seq\nATGCGATCGATCG...'}
        className="w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 font-mono text-xs text-ink placeholder:text-ink-muted focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink"
      />

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        {fileMeta ? (
          <span className="font-mono text-ink-secondary">
            {fileMeta.name} · {formatBytes(fileMeta.size)}
          </span>
        ) : (
          <span className="text-ink-muted">{helperText}</span>
        )}
        {fileError && <span className="text-status-error">{fileError}</span>}
      </div>
    </div>
  );
}
