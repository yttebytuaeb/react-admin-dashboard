import React from 'react';
import { ChevronUp, ChevronDown } from 'lucide-react';

interface Column {
  key: string;
  label: string;
  sortable?: boolean;
  render?: (value: any, row: any) => React.ReactNode;
}

interface TableProps {
  columns: Column[];
  data: any[];
  selectedRows?: Set<number>;
  onRowSelect?: (id: number) => void;
  onSelectAll?: (selected: boolean) => void;
  sortField?: string;
  sortDirection?: 'asc' | 'desc';
  onSort?: (field: string) => void;
  loading?: boolean;
  emptyMessage?: string;
}

export const Table: React.FC<TableProps> = ({
  columns,
  data,
  selectedRows = new Set(),
  onRowSelect,
  onSelectAll,
  sortField,
  sortDirection,
  onSort,
  loading = false,
  emptyMessage = 'No data found'
}) => {
  const allSelected = data.length > 0 && selectedRows.size === data.length;
  const indeterminate = selectedRows.size > 0 && selectedRows.size < data.length;

  const handleSort = (column: Column) => {
    if (column.sortable && onSort) {
      onSort(column.key);
    }
  };

  if (loading) {
    return (
      <div className="animate-pulse">
        <div className="w-full h-8 bg-slate-200 rounded mb-2"></div>
        {[...Array(5)].map((_, i) => (
          <div key={i} className="w-full h-12 bg-slate-100 rounded mb-2"></div>
        ))}
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse">
        <thead>
          <tr className="bg-slate-50 border-b border-slate-200">
            {onRowSelect && (
              <th className="w-12 px-4 py-3 text-left">
                <input
                  type="checkbox"
                  checked={allSelected}
                  ref={input => {
                    if (input) {
                      input.indeterminate = indeterminate;
                    }
                  }}
                  onChange={(e) => onSelectAll?.(e.target.checked)}
                  className="rounded border-slate-300 text-primary-600 focus:ring-primary-500"
                />
              </th>
            )}
            {columns.map((column) => (
              <th
                key={column.key}
                className={`px-4 py-3 text-left text-sm font-medium text-slate-700 ${
                  column.sortable ? 'cursor-pointer hover:bg-slate-100' : ''
                }`}
                onClick={() => handleSort(column)}
              >
                <div className="flex items-center space-x-1">
                  <span>{column.label}</span>
                  {column.sortable && sortField === column.key && (
                    sortDirection === 'asc' ? 
                      <ChevronUp className="h-4 w-4" /> : 
                      <ChevronDown className="h-4 w-4" />
                  )}
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-slate-200">
          {data.map((row, index) => (
            <tr 
              key={row.id || index}
              className="hover:bg-slate-50 transition-colors"
            >
              {onRowSelect && (
                <td className="px-4 py-3">
                  <input
                    type="checkbox"
                    checked={selectedRows.has(row.id)}
                    onChange={() => onRowSelect(row.id)}
                    className="rounded border-slate-300 text-primary-600 focus:ring-primary-500"
                  />
                </td>
              )}
              {columns.map((column) => (
                <td key={column.key} className="px-4 py-3 text-sm text-slate-700">
                  {column.render ? column.render(row[column.key], row) : row[column.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      
      {data.length === 0 && (
        <div className="text-center py-12 bg-white">
          <div className="text-slate-400 text-lg mb-2">📊</div>
          <p className="text-slate-500">{emptyMessage}</p>
        </div>
      )}
    </div>
  );
};