// app/code/[code]/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { notFound } from 'next/navigation';
import { Link } from '@prisma/client';
import moment from 'moment';
import { TrendingUp, Clock, Calendar } from 'lucide-react';

interface StatsPageProps {
  params: {
    code: string;
  };
}

export default function StatsPage({ params }: StatsPageProps) {
  const code = params.code;
  const [link, setLink] = useState<Link | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchStats = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/links/${code}`);
        if (res.status === 404) {
          return notFound(); 
        }
        if (!res.ok) throw new Error('Failed to fetch stats');
        
        const data: Link = await res.json();
        setLink(data);
      } catch (err) {
        setError('Could not retrieve link statistics. It may be deleted or the code is invalid.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, [code]);

  if (loading) {
    return <p className="text-center p-8">Loading statistics for **/{code}**...</p>;
  }

  if (error) {
    return <p className="text-red-600 text-center p-8 bg-red-50 border border-red-200 rounded">Error: {error}</p>;
  }

  if (!link) return notFound(); 

  return (
    <div className="bg-white p-8 rounded-lg shadow-xl max-w-2xl mx-auto">
      <h2 className="text-3xl font-bold text-indigo-700 mb-6 border-b pb-4">
        Stats for: <span className="text-gray-800">/{link.shortCode}</span>
      </h2>
      
      <p className="text-lg mb-6">
        <strong>Target URL:</strong> <a href={link.targetUrl} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline break-words">{link.targetUrl}</a>
      </p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center border-t pt-6">
        
        <div className="p-4 bg-indigo-50 rounded-lg">
            <TrendingUp className="h-6 w-6 text-indigo-600 mx-auto mb-2" />
            <span className="font-semibold block text-sm text-gray-700">Total Clicks</span>
            <span className="text-4xl font-extrabold text-indigo-700">{link.totalClicks}</span>
        </div>
        
        <div className="p-4 bg-gray-100 rounded-lg">
            <Clock className="h-6 w-6 text-gray-500 mx-auto mb-2" />
            <span className="font-semibold block text-sm text-gray-700">Last Clicked</span> 
            <span className="text-base text-gray-600">
              {link.lastClicked ? moment(link.lastClicked).fromNow() : 'Never'} 
            </span>
        </div>
        
        <div className="p-4 bg-gray-100 rounded-lg">
            <Calendar className="h-6 w-6 text-gray-500 mx-auto mb-2" />
            <span className="font-semibold block text-sm text-gray-700">Created At</span> 
            <span className="text-base text-gray-600">{moment(link.createdAt).format('YYYY-MM-DD')}</span>
        </div>
      </div>
    </div>
  );
}