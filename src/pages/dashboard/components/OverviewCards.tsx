import React from 'react';
import { TrendingUp, ShoppingCart, Users, Package } from 'lucide-react';

const stats = [
  {
    name: 'Total Sales',
    value: '$24,580',
    change: '+12.5%',
    changeType: 'positive',
    icon: TrendingUp,
  },
  {
    name: 'Total Orders',
    value: '1,428',
    change: '+8.2%',
    changeType: 'positive',
    icon: ShoppingCart,
  },
  {
    name: 'Customers',
    value: '892',
    change: '+5.7%',
    changeType: 'positive',
    icon: Users,
  },
  {
    name: 'Products',
    value: '156',
    change: '-2.3%',
    changeType: 'negative',
    icon: Package,
  },
];

export const OverviewCards: React.FC = () => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {stats.map((stat) => {
        const Icon = stat.icon;
        return (
          <div
            key={stat.name}
            className="bg-white p-6 rounded-xl shadow-sm border border-slate-200"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">{stat.name}</p>
                <p className="text-2xl font-bold text-slate-900 mt-1">{stat.value}</p>
                <p
                  className={`text-sm mt-1 ${
                    stat.changeType === 'positive' ? 'text-green-600' : 'text-red-600'
                  }`}
                >
                  {stat.change} from last month
                </p>
              </div>
              <div className="p-3 bg-primary-50 rounded-lg">
                <Icon className="h-6 w-6 text-primary-600" />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};