import React from 'react';
import { orderApi } from '../../../api/order';
import type { Order } from '../../../types';
import { format } from 'date-fns';

export const RecentOrders: React.FC = () => {
  const [orders, setOrders] = React.useState<Order[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);

  React.useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await orderApi.getOrders({
          'pagination[pageSize]': 5,
          'sort': 'createdAt:desc'
        });
        // Fixed: Remove the extra .data access
        setOrders(response.data || []);
      } catch (error) {
        console.error('Error fetching orders:', error);
        setOrders([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchOrders();
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid':
        return 'bg-green-100 text-green-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'failed':
        return 'bg-red-100 text-red-800';
      case 'refunded':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (isLoading) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h2 className="text-lg font-semibold text-slate-800 mb-4">Recent Orders</h2>
        <div className="animate-pulse">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="flex items-center justify-between py-4 border-b border-slate-200">
              <div className="space-y-2">
                <div className="h-4 bg-slate-200 rounded w-32"></div>
                <div className="h-3 bg-slate-200 rounded w-24"></div>
              </div>
              <div className="h-6 bg-slate-200 rounded w-20"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-slate-800">Recent Orders</h2>
        <button className="text-primary-600 hover:text-primary-700 text-sm font-medium">
          View All
        </button>
      </div>

      <div className="space-y-4">
        {orders.map((order) => (
          <div
            key={order.id}
            className="flex items-center justify-between py-3 border-b border-slate-100 last:border-b-0"
          >
            <div>
              <p className="font-medium text-slate-800">
                #{order.attributes.order_number}
              </p>
              <p className="text-sm text-slate-500">
                {format(new Date(order.attributes.createdAt), 'MMM dd, yyyy')}
              </p>
            </div>
            
            <div className="text-right">
              <p className="font-semibold text-slate-800">
                ${order.attributes.total_amount}
              </p>
              <span
                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${getStatusColor(
                  order.attributes.payment_status
                )}`}
              >
                {order.attributes.payment_status}
              </span>
            </div>
          </div>
        ))}

        {orders.length === 0 && (
          <div className="text-center py-8">
            <p className="text-slate-500">No orders found</p>
          </div>
        )}
      </div>
    </div>
  );
};