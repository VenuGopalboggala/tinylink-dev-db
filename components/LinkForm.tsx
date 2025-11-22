// components/LinkForm.tsx
'use client';

import { useState } from 'react';
import { createLinkSchema } from '@/lib/validation';
import { z } from 'zod';
import { Loader2, Link as LinkIcon, Edit3, XCircle } from 'lucide-react';

type LinkFormData = z.infer<typeof createLinkSchema>;

interface LinkFormProps {
  onSuccess: () => void;
}

export default function LinkForm({ onSuccess }: LinkFormProps) {
  const [formData, setFormData] = useState<LinkFormData>({ targetUrl: '', shortCode: '' });
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [formErrors, setFormErrors] = useState<z.ZodIssue[]>([]);
  const [success, setSuccess] = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));

    // Real-time validation update
    const result = createLinkSchema.safeParse({ ...formData, [name]: value });
    if (!result.success) {
         setFormErrors(result.error.issues);
    } else {
         setFormErrors(prev => prev.filter(issue => !issue.path.includes(name)));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setApiError(null);
    setSuccess(null);
    setFormErrors([]);

    const result = createLinkSchema.safeParse(formData);

    if (!result.success) {
      setFormErrors(result.error.issues);
      setLoading(false);
      return;
    }

    try {
      const res = await fetch('/api/links', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(result.data),
      });

      const responseBody = await res.json();

      if (res.ok && res.status === 201) {
        setSuccess(`Link created successfully! Short code: /${responseBody.shortCode}`);
        setFormData({ targetUrl: '', shortCode: '' });
        onSuccess();
      } else if (res.status === 409) {
        setApiError(responseBody.error); // 409 Conflict handled
      } else {
        setApiError(responseBody.error || 'An unexpected error occurred.');
      }
    } catch (error) {
      setApiError('Network error. Could not connect to the server.');
    } finally {
      setLoading(false);
    }
  };

  const isFormInvalid = formErrors.length > 0;
  
  const getErrorMessage = (field: keyof LinkFormData): string | undefined => {
      const issue = formErrors.find(e => e.path.includes(field));
      return issue ? issue.message : undefined;
  };


  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Target URL Input */}
      <div>
        <label htmlFor="targetUrl" className="block text-sm font-medium text-gray-700">
          Target URL (The long link)
        </label>
        <div className="mt-1 flex rounded-md shadow-sm">
          <span className="inline-flex items-center px-3 rounded-l-md border border-r-0 border-gray-300 bg-gray-50 text-gray-500 sm:text-sm">
            <LinkIcon className="h-4 w-4" />
          </span>
          <input
            id="targetUrl"
            name="targetUrl"
            type="url"
            required
            value={formData.targetUrl}
            onChange={handleChange}
            placeholder="https://www.example.com/very/long/path"
            className={`flex-1 block w-full rounded-none rounded-r-md sm:text-sm p-2 border ${getErrorMessage('targetUrl') ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : 'border-gray-300 focus:ring-indigo-500 focus:border-indigo-500'}`}
          />
        </div>
        {getErrorMessage('targetUrl') && (
            <p className="mt-2 text-sm text-red-600 flex items-center"><XCircle className="h-4 w-4 mr-1"/>{getErrorMessage('targetUrl')}</p>
        )}
      </div>

      {/* Custom Code Input (Optional) */}
      <div>
        <label htmlFor="shortCode" className="block text-sm font-medium text-gray-700">
          Custom Short Code (Optional, e.g., 'docs')
        </label>
        <div className="mt-1 flex rounded-md shadow-sm">
          <span className="inline-flex items-center px-3 rounded-l-md border border-r-0 border-gray-300 bg-gray-50 text-gray-500 sm:text-sm">
            <Edit3 className="h-4 w-4" />
          </span>
          <input
            id="shortCode"
            name="shortCode"
            type="text"
            value={formData.shortCode}
            onChange={handleChange}
            placeholder="6-8 alphanumeric chars"
            className={`flex-1 block w-full rounded-none rounded-r-md sm:text-sm p-2 border ${getErrorMessage('shortCode') ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : 'border-gray-300 focus:ring-indigo-500 focus:border-indigo-500'}`}
          />
        </div>
        <p className="mt-2 text-xs text-gray-500">If left blank, a random 7-character code will be generated.</p>
        {getErrorMessage('shortCode') && (
            <p className="mt-2 text-sm text-red-600 flex items-center"><XCircle className="h-4 w-4 mr-1"/>{getErrorMessage('shortCode')}</p>
        )}
      </div>

      {/* Error/Success Messages */}
      {apiError && (
        <div className="p-3 bg-red-100 border border-red-400 text-red-700 rounded relative">
          <p className="font-semibold">Error:</p> {apiError}
        </div>
      )}

      {success && (
        <div className="p-3 bg-green-100 border border-green-400 text-green-700 rounded relative">
          <p className="font-semibold">Success!</p> {success}
        </div>
      )}

      {/* Submit Button */}
      <button
        type="submit"
        disabled={loading || isFormInvalid}
        className={`w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white ${
          loading || isFormInvalid
            ? 'bg-indigo-300 cursor-not-allowed'
            : 'bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500'
        }`}
      >
        {loading ? (
          <><Loader2 className="h-5 w-5 mr-2 animate-spin" /> Creating Link...</>
        ) : (
          'Shorten URL'
        )}
      </button>
    </form>
  );
}