// components/LinkTable.tsx
'use client';

import { useState, useMemo } from 'react';
import { Link } from '@prisma/client';
import moment from 'moment';
import { Trash2, TrendingUp, Link as LinkIcon, Clock, ArrowUp, ArrowDown } from 'lucide-react';
import CopyButton from './CopyButton';
import NextLink from 'next/link';

interface ClientLink extends Link {}

interface LinkTableProps {
  links: ClientLink[];
  loading: boolean;
  onDelete: (code: string) => void;
  baseLink: string;
}

type SortKey = keyof ClientLink;
type SortOrder = 'asc' | 'desc';

export default function LinkTable({ links, loading, onDelete, baseLink }: LinkTableProps) {
  const [sortConfig, setSortConfig] = useState<{ key: SortKey; direction: SortOrder }>({
    key: 'createdAt',
    direction: 'desc',
  });

  const sortedLinks = useMemo(() => {
    if (loading || links.length === 0) return [];
    
    const sortableLinks = [...links];

    sortableLinks.sort((a, b) => {
      const aValue = a[sortConfig.key];
      const bValue = b[sortConfig.key];
      
      if (sortConfig.key === 'lastClicked') {
        const aTime = aValue ? new Date(aValue as Date).getTime() : 0;
        const bTime = bValue ? new Date(bValue as Date).getTime() : 0;
        if (aTime < bTime) return sortConfig.direction === 'asc' ? -1 : 1;
        if (aTime > bTime) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
      }
      
      if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });

    return sortableLinks;
  }, [links, loading, sortConfig]);

  const requestSort = (key: SortKey) => {
    let direction: SortOrder = 'desc';
    if (sortConfig.key === key && sortConfig.direction === 'desc') {
      direction = 'asc';
    }
    setSortConfig({ key, direction });
  };

  const renderSortIndicator = (key: SortKey) => {
    if (sortConfig.key !== key) return null;
    return sortConfig.direction === 'asc' ? <ArrowUp className="w-3 h-3 ml-1" /> : <ArrowDown className="w-3 h-3 ml-1" />;
  };

  if (loading) {
    return <p className="text-center py-10 text-gray-500">Loading links...</p>;
  }
  
  if (links.length === 0 && !loading) {
    return (
        <div className="text-center py-10 text-gray-500 border border-dashed border-gray-300 rounded-lg">
            <LinkIcon className="h-8 w-8 mx-auto mb-2 text-gray-400" />
            <p className="font-semibold">No links created yet.</p>
            <p className="text-sm">Use the form above to get started!</p>
        </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead>
          <tr className="bg-gray-50">
            {/* Header: Short Code */}
            <th 
              className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
              onClick={() => requestSort('shortCode')}
            >
              <div className="flex items-center">
                Short Code {renderSortIndicator('shortCode')}
              </div>
            </th>
            {/* Header: Target URL */}
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Target URL
            </th>
            {/* Header: Clicks */}
            <th 
              className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
              onClick={() => requestSort('totalClicks')}
            >
              <div className="flex items-center">
                <TrendingUp className="w-4 h-4 mr-1" /> Clicks {renderSortIndicator('totalClicks')}
              </div>
            </th>
            {/* Header: Last Clicked */}
            <th 
              className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 hidden sm:table-cell"
              onClick={() => requestSort('lastClicked')}
            >
              <div className="flex items-center">
                <Clock className="w-4 h-4 mr-1" /> Last Clicked {renderSortIndicator('lastClicked')}
              </div>
            </th>
            {/* Header: Actions */}
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {sortedLinks.map((link) => {
            const shortLink = `${baseLink}/${link.shortCode}`;
            return (
              <tr key={link.id} className="hover:bg-gray-50">
                {/* Short Code Cell */}
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-indigo-600">
                  <div className="flex items-center group">
                    <NextLink href={`/code/${link.shortCode}`} className="hover:underline">
                      /{link.shortCode}
                    </NextLink>
                    <CopyButton text={shortLink} className="ml-2 opacity-0 group-hover:opacity-100" />
                  </div>
                </td>
                {/* Target URL Cell (Truncated) */}
                <td className="px-6 py-4 text-sm text-gray-900 max-w-xs overflow-hidden">
                  <a href={link.targetUrl} target="_blank" rel="noopener noreferrer" 
                     className="hover:text-indigo-600 truncate block" 
                     title={link.targetUrl}>
                    {link.targetUrl}
                  </a>
                </td>
                {/* Clicks Cell */}
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-semibold">
                  {link.totalClicks}
                </td>
                {/* Last Clicked Cell */}
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 hidden sm:table-cell">
                  {link.lastClicked ? moment(link.lastClicked).fromNow() : 'N/A'}
                </td>
                {/* Actions Cell (Delete) */}
                <td className="px-6 py-4 whitespace-nowrap text-left text-sm font-medium">
                  <button
                    onClick={() => {
                        if (window.confirm(`Are you sure you want to delete the link: /${link.shortCode}? This cannot be undone.`)) {
                            onDelete(link.shortCode);
                        }
                    }}
                    className="text-red-600 hover:text-red-900 p-1 rounded-full hover:bg-red-50"
                    aria-label={`Delete link ${link.shortCode}`}
                  >
                    <Trash2 className="h-5 w-5" />
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}