import React from 'react';
import { productVariantApi } from '../../../api/product-variant';
import type { ProductVariant } from '../../../types';
import { AlertTriangle } from 'lucide-react';

export const LowStockAlerts: React.FC = () => {
  const [lowStockVariants, setLowStockVariants] = React.useState<ProductVariant[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);

  React.useEffect(() => {
    const fetchLowStock = async () => {
      try {
        const response = await productVariantApi.getLowStockVariants(10);
        // Fixed: Remove the extra .data access
        setLowStockVariants(response.data || []);
      } catch (error) {
        console.error('Error fetching low stock variants:', error);
        setLowStockVariants([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchLowStock();
  }, []);

  if (isLoading) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h2 className="text-lg font-semibold text-slate-800 mb-4">Low Stock Alerts</h2>
        <div className="animate-pulse space-y-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="flex items-center space-x-3">
              <div className="h-10 w-10 bg-slate-200 rounded"></div>
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-slate-200 rounded"></div>
                <div className="h-3 bg-slate-200 rounded w-20"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-slate-800">Low Stock Alerts</h2>
        {lowStockVariants.length > 0 && (
          <span className="bg-red-100 text-red-800 text-xs font-medium px-2.5 py-0.5 rounded-full">
            {lowStockVariants.length} items
          </span>
        )}
      </div>

      <div className="space-y-4">
        {lowStockVariants.slice(0, 5).map((variant) => (
          <div
            key={variant.id}
            className="flex items-center space-x-3 p-3 bg-red-50 rounded-lg border border-red-100"
          >
            <div className="p-2 bg-red-100 rounded-lg">
              <AlertTriangle className="h-4 w-4 text-red-600" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-slate-800 truncate">
                {variant.attributes.product?.data?.attributes.name}
              </p>
              <p className="text-sm text-slate-600">
                {variant.attributes.color} - {variant.attributes.size}
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm font-semibold text-red-600">
                {variant.attributes.stock_quantity} left
              </p>
            </div>
          </div>
        ))}

        {lowStockVariants.length === 0 && (
          <div className="text-center py-4">
            <div className="p-3 bg-green-50 rounded-lg border border-green-100 inline-flex mb-2">
              <AlertTriangle className="h-6 w-6 text-green-600" />
            </div>
            <p className="text-sm text-slate-600">All items are well stocked</p>
          </div>
        )}

        {lowStockVariants.length > 5 && (
          <button className="w-full text-center text-primary-600 hover:text-primary-700 text-sm font-medium py-2">
            View all {lowStockVariants.length} items
          </button>
        )}
      </div>
    </div>
  );
};