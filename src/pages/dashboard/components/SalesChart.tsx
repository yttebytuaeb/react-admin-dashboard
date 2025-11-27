import React from 'react';

export const SalesChart: React.FC = () => {
  // This is a placeholder chart - you can integrate with Chart.js or Recharts later
  const salesData = [
    { month: 'Jan', sales: 4000 },
    { month: 'Feb', sales: 3000 },
    { month: 'Mar', sales: 5000 },
    { month: 'Apr', sales: 2780 },
    { month: 'May', sales: 1890 },
    { month: 'Jun', sales: 2390 },
    { month: 'Jul', sales: 3490 },
  ];

  const maxSales = Math.max(...salesData.map(d => d.sales));

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold text-slate-800">Sales Overview</h2>
        <select className="text-sm border border-slate-300 rounded-lg px-3 py-1 focus:outline-none focus:ring-2 focus:ring-primary-500">
          <option>Last 7 days</option>
          <option>Last 30 days</option>
          <option>Last 90 days</option>
        </select>
      </div>

      <div className="space-y-4">
        {/* Simple bar chart */}
        <div className="flex items-end justify-between h-48">
          {salesData.map((data) => (
            <div key={data.month} className="flex flex-col items-center flex-1">
              <div
                className="w-8 bg-gradient-to-t from-primary-500 to-primary-400 rounded-t-lg transition-all hover:from-primary-600 hover:to-primary-500"
                style={{ height: `${(data.sales / maxSales) * 100}%` }}
              ></div>
              <span className="text-xs text-slate-500 mt-2">{data.month}</span>
            </div>
          ))}
        </div>

        {/* Chart legend */}
        <div className="flex items-center justify-center space-x-6 text-sm">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-primary-500 rounded"></div>
            <span className="text-slate-600">Sales</span>
          </div>
        </div>
      </div>
    </div>
  );
};