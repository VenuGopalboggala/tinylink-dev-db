// components/CopyButton.tsx
'use client';

import { useState } from 'react';
import { Clipboard, Check } from 'lucide-react';

interface CopyButtonProps {
  text: string;
  className?: string;
}

export default function CopyButton({ text, className }: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
      alert('Copy failed. Please copy manually.');
    }
  };

  return (
    <button
      onClick={handleCopy}
      className={`p-1 rounded-full transition-colors ${className || 'hover:bg-indigo-100'}`}
      aria-label="Copy to clipboard"
    >
      {copied ? (
        <Check className="h-4 w-4 text-green-500" />
      ) : (
        <Clipboard className="h-4 w-4 text-gray-500 hover:text-indigo-600" />
      )}
    </button>
  );
}