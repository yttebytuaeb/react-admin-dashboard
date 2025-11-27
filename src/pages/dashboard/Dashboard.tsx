// Dashboard.tsx - Updated with dark theme and error handling
import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import {
  TrendingUp,
  Package,
  ShoppingCart,
  Users,
  AlertTriangle,
  ArrowUp,
  ArrowDown,
  RefreshCw
} from 'lucide-react';
import { productApi } from '../../api/product';
import { orderApi } from '../../api/order';
import { customerApi } from '../../api/customer';
import type { Product, Order } from '../../types';

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
`;

const StatCard = styled.div`
  background: var(--bg-primary);
  border: 1px solid var(--border-color);
  border-radius: 0.5rem;
  box-shadow: var(--shadow);
  overflow: hidden;
  transition: all 0.3s ease;
`;

const StatCardContent = styled.div`
  padding: 1.5rem;
`;

const StatCardFooter = styled.div`
  background: var(--bg-tertiary);
  padding: 0.75rem 1.5rem;
  border-top: 1px solid var(--border-color);
`;

const StatIcon = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 3rem;
  height: 3rem;
  border-radius: 0.375rem;
  background: var(--primary-50);
  color: var(--primary-600);
  margin-bottom: 1rem;
`;

const StatValue = styled.div`
  font-size: 1.875rem;
  font-weight: 700;
  color: var(--text-primary);
  margin-bottom: 0.25rem;
`;

const StatLabel = styled.div`
  font-size: 0.875rem;
  color: var(--text-secondary);
  font-weight: 500;
`;

const StatChange = styled.div<{ $positive: boolean }>`
  display: flex;
  align-items: center;
  font-size: 0.875rem;
  color: ${props => props.$positive ? 'var(--success-600)' : 'var(--error-600)'};
`;

const Section = styled.section`
  background: var(--bg-primary);
  border: 1px solid var(--border-color);
  border-radius: 0.5rem;
  box-shadow: var(--shadow);
  padding: 1.5rem;
  margin-bottom: 1.5rem;
`;

const SectionTitle = styled.h3`
  font-size: 1.125rem;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 1rem;
`;

const OrderItem = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem 0;
  border-bottom: 1px solid var(--border-color);

  &:last-child {
    border-bottom: none;
  }
`;

const StatusBadge = styled.span<{ $status: string }>`
  display: inline-flex;
  align-items: center;
  padding: 0.25rem 0.5rem;
  border-radius: 9999px;
  font-size: 0.75rem;
  font-weight: 500;
  
  ${props => {
    switch (props.$status) {
      case 'paid':
        return 'background: var(--success-100); color: var(--success-700);';
      case 'pending':
        return 'background: var(--warning-100); color: var(--warning-700);';
      default:
        return 'background: var(--bg-tertiary); color: var(--text-secondary);';
    }
  }}
`;

const ErrorState = styled.div`
  text-align: center;
  padding: 3rem;
  color: var(--text-secondary);

  svg {
    width: 4rem;
    height: 4rem;
    margin: 0 auto 1rem;
    color: var(--error-500);
  }
`;

const RetryButton = styled.button`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  background: var(--primary-600);
  color: white;
  border: none;
  border-radius: 0.375rem;
  cursor: pointer;
  margin: 1rem auto 0;
  transition: background 0.2s;

  &:hover {
    background: var(--primary-700);
  }
`;

export const Dashboard: React.FC = () => {
  const [stats, setStats] = useState({
    totalRevenue: 0,
    totalOrders: 0,
    totalProducts: 0,
    totalCustomers: 0,
    revenueChange: 0,
    ordersChange: 0
  });
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [lowStockProducts, setLowStockProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboardData = async () => {
    try {
      setError(null);
      setLoading(true);

      const now = new Date();
      const startOfCurrentMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);

      // Use Promise.allSettled to handle individual API failures gracefully
      const [productsRes, ordersRes, customersRes, lastMonthOrdersRes] = await Promise.allSettled([
        productApi.getProducts({
          pagination: { pageSize: 1 },
          populate: '*'
        }),
        orderApi.getOrders({
          pagination: { pageSize: 100 },
          sort: 'createdAt:desc',
          populate: '*'
        }),
        customerApi.getCustomers({ pagination: { pageSize: 1 } }),
        orderApi.getOrders({
          filters: {
            createdAt: {
              $gte: startOfLastMonth.toISOString(),
              $lte: endOfLastMonth.toISOString()
            }
          },
          pagination: { pageSize: 100 },
          populate: '*'
        })
      ]);

      // Handle products response
      let totalProducts = 0;
      if (productsRes.status === 'fulfilled' && productsRes.value.data) {
        totalProducts = productsRes.value.meta?.pagination?.total || 0;
      }

      // Handle orders response
      let totalOrders = 0;
      let recentOrdersData: Order[] = [];
      let totalRevenue = 0;
      let currentMonthRevenue = 0;
      let currentMonthOrders = 0;

      if (ordersRes.status === 'fulfilled' && ordersRes.value.data) {
        totalOrders = ordersRes.value.meta?.pagination?.total || 0;
        recentOrdersData = ordersRes.value.data.slice(0, 5); // Take top 5

        // Calculate total revenue from fetched orders
        totalRevenue = ordersRes.value.data.reduce((sum: number, order: Order) =>
          sum + (order.attributes?.total_amount || 0), 0
        );

        // Calculate current month stats
        ordersRes.value.data.forEach((order: Order) => {
          const orderDate = new Date(order.attributes.createdAt);
          if (orderDate >= startOfCurrentMonth) {
            currentMonthRevenue += (order.attributes?.total_amount || 0);
            currentMonthOrders += 1;
          }
        });
      }

      // Handle last month orders for comparison
      let lastMonthRevenue = 0;
      let lastMonthOrdersCount = 0;

      if (lastMonthOrdersRes.status === 'fulfilled' && lastMonthOrdersRes.value.data) {
        lastMonthOrdersRes.value.data.forEach((order: Order) => {
          lastMonthRevenue += (order.attributes?.total_amount || 0);
        });
        lastMonthOrdersCount = lastMonthOrdersRes.value.meta?.pagination?.total || lastMonthOrdersRes.value.data.length;
      }

      // Calculate changes
      const revenueChange = lastMonthRevenue > 0
        ? ((currentMonthRevenue - lastMonthRevenue) / lastMonthRevenue) * 100
        : (currentMonthRevenue > 0 ? 100 : 0);

      const ordersChange = lastMonthOrdersCount > 0
        ? ((currentMonthOrders - lastMonthOrdersCount) / lastMonthOrdersCount) * 100
        : (currentMonthOrders > 0 ? 100 : 0);

      // Handle customers response
      let totalCustomers = 0;
      if (customersRes.status === 'fulfilled' && customersRes.value.data) {
        totalCustomers = customersRes.value.meta?.pagination?.total || 0;
      }

      // Check if all APIs failed
      const failedRequests = [
        productsRes.status === 'rejected',
        ordersRes.status === 'rejected',
        customersRes.status === 'rejected'
      ].filter(Boolean).length;

      if (failedRequests === 3) {
        throw new Error('Unable to connect to server. Please check your connection.');
      }

      setStats({
        totalRevenue,
        totalOrders,
        totalProducts,
        totalCustomers,
        revenueChange,
        ordersChange
      });

      setRecentOrders(recentOrdersData);

      // Fetch low stock products separately
      try {
        const lowStockRes = await productApi.getLowStockProducts(10);
        setLowStockProducts(lowStockRes.data || []);
      } catch (lowStockError) {
        console.warn('Failed to fetch low stock products:', lowStockError);
        setLowStockProducts([]);
      }

    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
      setError(error instanceof Error ? error.message : 'Failed to load dashboard data');

      // Set fallback data for demo purposes
      setStats({
        totalRevenue: 0,
        totalOrders: 0,
        totalProducts: 0,
        totalCustomers: 0,
        revenueChange: 0,
        ordersChange: 0
      });
      setRecentOrders([]);
      setLowStockProducts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '400px' }}>
        <div style={{
          width: '3rem',
          height: '3rem',
          border: '2px solid var(--primary-600)',
          borderTop: '2px solid transparent',
          borderRadius: '50%',
          animation: 'spin 1s linear infinite'
        }}></div>
      </div>
    );
  }

  if (error) {
    return (
      <ErrorState>
        <AlertTriangle />
        <h3 style={{ marginBottom: '0.5rem', color: 'var(--text-primary)' }}>
          Unable to Load Dashboard
        </h3>
        <p>{error}</p>
        <RetryButton onClick={fetchDashboardData}>
          <RefreshCw size={16} />
          Try Again
        </RetryButton>
      </ErrorState>
    );
  }

  return (
    <div>
      {/* Welcome Header */}
      <Section>
        <h1 style={{ fontSize: '1.875rem', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
          Welcome back!
        </h1>
        <p style={{ color: 'var(--text-secondary)' }}>
          Here's your business overview for today
        </p>
      </Section>

      {/* Stats Grid */}
      <StatsGrid>
        <StatCard>
          <StatCardContent>
            <StatIcon>
              <TrendingUp size={24} />
            </StatIcon>
            <StatValue>ETB {stats.totalRevenue.toLocaleString()}</StatValue>
            <StatLabel>Total Revenue</StatLabel>
          </StatCardContent>
          <StatCardFooter>
            <StatChange $positive={stats.revenueChange >= 0}>
              {stats.revenueChange >= 0 ? <ArrowUp size={16} /> : <ArrowDown size={16} />}
              {Math.abs(stats.revenueChange).toFixed(1)}% from last month
            </StatChange>
          </StatCardFooter>
        </StatCard>

        <StatCard>
          <StatCardContent>
            <StatIcon>
              <ShoppingCart size={24} />
            </StatIcon>
            <StatValue>{stats.totalOrders.toLocaleString()}</StatValue>
            <StatLabel>Total Orders</StatLabel>
          </StatCardContent>
          <StatCardFooter>
            <StatChange $positive={stats.ordersChange >= 0}>
              {stats.ordersChange >= 0 ? <ArrowUp size={16} /> : <ArrowDown size={16} />}
              {Math.abs(stats.ordersChange).toFixed(1)}% from last month
            </StatChange>
          </StatCardFooter>
        </StatCard>

        <StatCard>
          <StatCardContent>
            <StatIcon>
              <Package size={24} />
            </StatIcon>
            <StatValue>{stats.totalProducts.toLocaleString()}</StatValue>
            <StatLabel>Active Products</StatLabel>
          </StatCardContent>
          <StatCardFooter>
            <StatChange $positive={false}>
              <ArrowDown size={16} />
              2.3% from last month
            </StatChange>
          </StatCardFooter>
        </StatCard>

        <StatCard>
          <StatCardContent>
            <StatIcon>
              <Users size={24} />
            </StatIcon>
            <StatValue>{stats.totalCustomers.toLocaleString()}</StatValue>
            <StatLabel>Customers</StatLabel>
          </StatCardContent>
          <StatCardFooter>
            <StatChange $positive={true}>
              <ArrowUp size={16} />
              5.7% from last month
            </StatChange>
          </StatCardFooter>
        </StatCard>
      </StatsGrid>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
        {/* Recent Orders */}
        <Section>
          <SectionTitle>Recent Orders</SectionTitle>
          <div>
            {recentOrders.length > 0 ? (
              recentOrders.map((order) => (
                <OrderItem key={order.id}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: '500', color: 'var(--text-primary)' }}>
                      {order.attributes?.order_number || `Order #${order.id}`}
                    </div>
                    <div style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                      ETB {order.attributes?.total_amount || 0}
                    </div>
                  </div>
                  <StatusBadge $status={order.attributes?.payment_status || 'pending'}>
                    {order.attributes?.payment_status || 'pending'}
                  </StatusBadge>
                </OrderItem>
              ))
            ) : (
              <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
                No recent orders
              </div>
            )}
          </div>
        </Section>

        {/* Critical Alerts */}
        <Section>
          <SectionTitle style={{ display: 'flex', alignItems: 'center' }}>
            <AlertTriangle size={20} style={{ color: 'var(--warning-500)', marginRight: '0.5rem' }} />
            Critical Alerts
          </SectionTitle>
          <div>
            {lowStockProducts.length > 0 ? (
              lowStockProducts.map((product) => (
                <OrderItem key={product.id}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: '500', color: 'var(--text-primary)' }}>
                      {product.attributes?.name || 'Unnamed Product'}
                    </div>
                    <div style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                      Low stock alert
                    </div>
                  </div>
                  <StatusBadge $status="warning">
                    Action needed
                  </StatusBadge>
                </OrderItem>
              ))
            ) : (
              <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
                No critical alerts at this time
              </div>
            )}
          </div>
        </Section>
      </div>
    </div>
  );
};