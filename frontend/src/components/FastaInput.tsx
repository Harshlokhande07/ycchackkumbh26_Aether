import { Upload } from 'lucide-react';
import { useState, type ChangeEvent } from 'react';

const MAX_FILE_BYTES = 2 * 1024 * 1024;
const ALLOWED_EXTENSIONS = ['.fasta', '.fa', '.fna', '.txt'];

interface FastaInputProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export function FastaInput({ id, label, value, onChange, placeholder }: FastaInputProps) {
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
    const text = await file.text();
    onChange(text);
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-sm font-medium text-ink">
          {label}
        </label>
        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-line bg-surface-muted px-3 py-1 text-xs font-medium text-ink transition-colors duration-150 hover:bg-line/50">
          <Upload className="h-3.5 w-3.5 text-accent" />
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

      <textarea
        id={id}
        rows={4}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder ?? '>species_seq\nATGCGATCGATCG...'}
        className="w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 font-mono text-xs text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
      />

      {fileError && <p className="text-xs text-status-error">{fileError}</p>}
    </div>
  );
}
