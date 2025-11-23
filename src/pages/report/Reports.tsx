import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { Download, Filter, Calendar, BarChart3, TrendingUp, Users, ShoppingCart, Package } from 'lucide-react';
import { orderApi, productApi, customerApi } from '../../api';

const PageHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
`;

const PageTitle = styled.h1`
  font-size: 1.875rem;
  font-weight: 700;
  color: var(--text-primary);
  margin-bottom: 0.5rem;
`;

const PageSubtitle = styled.p`
  color: var(--text-tertiary);
`;

const HeaderActions = styled.div`
  display: flex;
  gap: 0.75rem;
`;

const ActionButton = styled.button`
  display: flex;
  align-items: center;
  padding: 0.5rem 1rem;
  border: 1px solid var(--border-color);
  border-radius: 0.375rem;
  background: var(--bg-primary);
  color: var(--text-secondary);
  font-size: 0.875rem;
  cursor: pointer;
  transition: all 0.2s;
  
  &:hover {
    background: var(--bg-tertiary);
  }
  
  svg {
    margin-right: 0.5rem;
    width: 1rem;
    height: 1rem;
  }
`;

const PrimaryButton = styled(ActionButton)`
  background: var(--primary-600);
  color: white;
  border-color: var(--primary-600);
  
  &:hover {
    background: var(--primary-700);
  }
`;

const ReportControls = styled.div`
  background: var(--bg-primary);
  border-radius: 0.5rem;
  box-shadow: var(--shadow);
  padding: 1.5rem;
  margin-bottom: 2rem;
  border: 1px solid var(--border-color);
`;

const ControlsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
  align-items: end;
`;

const ControlGroup = styled.div`
  display: flex;
  flex-direction: column;
`;

const Label = styled.label`
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--text-tertiary);
  margin-bottom: 0.5rem;
`;

const Select = styled.select`
  padding: 0.5rem 1rem;
  border: 1px solid var(--border-color);
  border-radius: 0.375rem;
  font-size: 0.875rem;
  background: var(--bg-primary);
  color: var(--text-primary);
  
  &:focus {
    outline: none;
    border-color: var(--primary-500);
  }
`;

const DateInput = styled.input`
  padding: 0.5rem 1rem;
  border: 1px solid var(--border-color);
  border-radius: 0.375rem;
  font-size: 0.875rem;
  background: var(--bg-primary);
  color: var(--text-primary);
  
  &:focus {
    outline: none;
    border-color: var(--primary-500);
  }
`;

const ReportGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
`;

const ReportCard = styled.div`
  background: var(--bg-primary);
  border-radius: 0.5rem;
  box-shadow: var(--shadow);
  padding: 1.5rem;
  border: 1px solid var(--border-color);
`;

const ReportCardHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 1rem;
`;

const ReportCardTitle = styled.h3`
  font-size: 1rem;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 0.25rem;
`;

const ReportCardSubtitle = styled.p`
  font-size: 0.875rem;
  color: var(--text-tertiary);
`;

const ReportCardValue = styled.div`
  font-size: 2rem;
  font-weight: 700;
  color: var(--text-primary);
  margin-bottom: 0.5rem;
`;

const ReportCardChange = styled.div<{ $positive: boolean }>`
  display: flex;
  align-items: center;
  font-size: 0.875rem;
  color: ${props => props.$positive ? 'var(--success-600)' : 'var(--error-600)'};
  
  svg {
    margin-right: 0.25rem;
  }
`;

const ChartPlaceholder = styled.div`
  height: 200px;
  background: var(--bg-tertiary);
  border-radius: 0.375rem;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-tertiary);
  margin-top: 1rem;
`;

const DataTable = styled.div`
  background: var(--bg-primary);
  border-radius: 0.5rem;
  box-shadow: var(--shadow);
  padding: 1.5rem;
  border: 1px solid var(--border-color);
`;

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
`;

const TableHeader = styled.thead`
  border-bottom: 1px solid var(--border-color);
`;

const TableHeaderCell = styled.th`
  padding: 1rem 0.75rem;
  text-align: left;
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--text-tertiary);
  text-transform: uppercase;
  letter-spacing: 0.05em;
`;

const TableRow = styled.tr`
  border-bottom: 1px solid var(--border-color);
  
  &:last-child {
    border-bottom: none;
  }
`;

const TableCell = styled.td`
  padding: 1rem 0.75rem;
  font-size: 0.875rem;
  color: var(--text-secondary);
`;

const LoadingSpinner = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  height: 200px;
  
  &::after {
    content: '';
    width: 3rem;
    height: 3rem;
    border: 2px solid var(--primary-600);
    border-top: 2px solid transparent;
    border-radius: 50%;
    animation: spin 1s linear infinite;
  }
`;

export const Reports: React.FC = () => {
  const [reportType, setReportType] = useState('sales');
  const [period, setPeriod] = useState('30d');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reportData, setReportData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [metrics, setMetrics] = useState({
    totalRevenue: 0,
    totalOrders: 0,
    activeProducts: 0,
    totalCustomers: 0,
    revenueChange: 0,
    ordersChange: 0,
    productsChange: 0,
    customersChange: 0
  });

  useEffect(() => {
    // Set default dates
    const end = new Date();
    const start = new Date();
    start.setDate(start.getDate() - 30);
    
    setStartDate(start.toISOString().split('T')[0]);
    setEndDate(end.toISOString().split('T')[0]);
    
    generateReport();
  }, []);

  const generateReport = async () => {
    setLoading(true);
    try {
      // Calculate date range based on period selection
      let start = new Date();
      let end = new Date();
      
      switch (period) {
        case '7d':
          start.setDate(start.getDate() - 7);
          break;
        case '30d':
          start.setDate(start.getDate() - 30);
          break;
        case '90d':
          start.setDate(start.getDate() - 90);
          break;
        case '1y':
          start.setFullYear(start.getFullYear() - 1);
          break;
        case 'custom':
          start = new Date(startDate);
          end = new Date(endDate);
          break;
      }

      let data;
      
      switch (reportType) {
        case 'sales':
          data = await generateSalesReport(start, end);
          break;
        case 'inventory':
          data = await generateInventoryReport();
          break;
        case 'customers':
          data = await generateCustomerReport(start, end);
          break;
        default:
          data = await generateSalesReport(start, end);
      }
      
      setReportData(data);
      await updateMetrics(start, end);
    } catch (error) {
      console.error('Failed to generate report:', error);
      // Fallback to empty data
      setReportData({
        current: 0,
        previous: 0,
        change: 0,
        data: []
      });
    } finally {
      setLoading(false);
    }
  };

  const updateMetrics = async (start: Date, end: Date) => {
    try {
      // Calculate previous period for comparison
      const periodDiff = end.getTime() - start.getTime();
      const prevStart = new Date(start.getTime() - periodDiff);
      const prevEnd = new Date(end.getTime() - periodDiff);

      // Fetch current period data
      const [currentOrders, currentProducts, currentCustomers] = await Promise.all([
        orderApi.getOrders({
          filters: {
            createdAt: {
              $gte: start.toISOString(),
              $lte: end.toISOString()
            }
          }
        }),
        productApi.getProducts({
          filters: { status: 'active' }
        }),
        customerApi.getCustomers()
      ]);

      // Fetch previous period data for comparison
      const [prevOrders, prevProducts, prevCustomers] = await Promise.all([
        orderApi.getOrders({
          filters: {
            createdAt: {
              $gte: prevStart.toISOString(),
              $lte: prevEnd.toISOString()
            }
          }
        }),
        productApi.getProducts({
          filters: { status: 'active' }
        }),
        customerApi.getCustomers()
      ]);

      const currentRevenue = currentOrders.data?.reduce((sum: number, order: any) => sum + (order.attributes.total_amount || 0), 0) || 0;
      const prevRevenue = prevOrders.data?.reduce((sum: number, order: any) => sum + (order.attributes.total_amount || 0), 0) || 0;
      const revenueChange = prevRevenue > 0 ? ((currentRevenue - prevRevenue) / prevRevenue) * 100 : 0;

      const currentOrderCount = currentOrders.data?.length || 0;
      const prevOrderCount = prevOrders.data?.length || 0;
      const ordersChange = prevOrderCount > 0 ? ((currentOrderCount - prevOrderCount) / prevOrderCount) * 100 : 0;

      const currentProductCount = currentProducts.data?.length || 0;
      const prevProductCount = prevProducts.data?.length || 0;
      const productsChange = prevProductCount > 0 ? ((currentProductCount - prevProductCount) / prevProductCount) * 100 : 0;

      const currentCustomerCount = currentCustomers.data?.length || 0;
      const prevCustomerCount = prevCustomers.data?.length || 0;
      const customersChange = prevCustomerCount > 0 ? ((currentCustomerCount - prevCustomerCount) / prevCustomerCount) * 100 : 0;

      setMetrics({
        totalRevenue: currentRevenue,
        totalOrders: currentOrderCount,
        activeProducts: currentProductCount,
        totalCustomers: currentCustomerCount,
        revenueChange,
        ordersChange,
        productsChange,
        customersChange
      });
    } catch (error) {
      console.error('Failed to update metrics:', error);
    }
  };

  const generateSalesReport = async (start: Date, end: Date) => {
    try {
      // Fetch orders for the period
      const ordersResponse = await orderApi.getOrders({
        filters: {
          createdAt: {
            $gte: start.toISOString(),
            $lte: end.toISOString()
          }
        },
        populate: '*'
      });

      const orders = ordersResponse.data || [];
      const totalRevenue = orders.reduce((sum: number, order: any) => sum + (order.attributes.total_amount || 0), 0);
      const totalOrders = orders.length;

      // Calculate previous period for comparison
      const prevStart = new Date(start);
      const prevEnd = new Date(end);
      const periodDiff = end.getTime() - start.getTime();
      
      prevStart.setTime(prevStart.getTime() - periodDiff);
      prevEnd.setTime(prevEnd.getTime() - periodDiff);

      const prevOrdersResponse = await orderApi.getOrders({
        filters: {
          createdAt: {
            $gte: prevStart.toISOString(),
            $lte: prevEnd.toISOString()
          }
        }
      });

      const prevOrders = prevOrdersResponse.data || [];
      const prevRevenue = prevOrders.reduce((sum: number, order: any) => sum + (order.attributes.total_amount || 0), 0);
      const change = prevRevenue > 0 ? ((totalRevenue - prevRevenue) / prevRevenue) * 100 : 0;

      // Generate weekly/monthly breakdown
      const breakdown = generateTimeBreakdown(orders, start, end);

      return {
        title: 'Sales Report',
        current: totalRevenue,
        previous: prevRevenue,
        change: change,
        totalOrders: totalOrders,
        data: breakdown
      };
    } catch (error) {
      console.error('Sales report error:', error);
      return {
        title: 'Sales Report',
        current: 0,
        previous: 0,
        change: 0,
        totalOrders: 0,
        data: []
      };
    }
  };

  const generateInventoryReport = async () => {
    try {
      const productsResponse = await productApi.getProducts({
        populate: '*'
      });

      const products = productsResponse.data || [];
      const activeProducts = products.filter((product: any) => product.attributes.status === 'active').length;
      
      const totalValue = products.reduce((sum: number, product: any) => {
        const cost = product.attributes.cost_price || 0;
        const stock = product.attributes.stock_quantity || 0;
        return sum + (cost * stock);
      }, 0);

      const lowStock = products.filter((product: any) => 
        (product.attributes.stock_quantity || 0) <= (product.attributes.low_stock_threshold || 10)
      ).length;

      return {
        title: 'Inventory Report',
        current: activeProducts,
        previous: 0, // You might want to track this over time
        change: 0,
        lowStock: lowStock,
        totalValue: totalValue,
        data: products.slice(0, 10).map((product: any) => ({
          product: product.attributes.name || 'Unknown',
          stock: product.attributes.stock_quantity || 0,
          cost: product.attributes.cost_price || 0,
          status: product.attributes.status
        }))
      };
    } catch (error) {
      console.error('Inventory report error:', error);
      return {
        title: 'Inventory Report',
        current: 0,
        previous: 0,
        change: 0,
        lowStock: 0,
        totalValue: 0,
        data: []
      };
    }
  };

  const generateCustomerReport = async (start: Date, end: Date) => {
    try {
      const customersResponse = await customerApi.getCustomers({
        populate: 'orders'
      });

      const customers = customersResponse.data || [];
      const newCustomers = customers.filter((customer: any) => {
        const createdAt = new Date(customer.attributes.createdAt);
        return createdAt >= start && createdAt <= end;
      }).length;

      // Calculate customer segments
      const segments = calculateCustomerSegments(customers);

      return {
        title: 'Customer Report',
        current: customers.length,
        previous: 0, // Track over time
        change: 0,
        newCustomers: newCustomers,
        data: segments
      };
    } catch (error) {
      console.error('Customer report error:', error);
      return {
        title: 'Customer Report',
        current: 0,
        previous: 0,
        change: 0,
        newCustomers: 0,
        data: []
      };
    }
  };

  const calculateCustomerSegments = (customers: any[]) => {
    const segments = {
      VIP: { customers: 0, revenue: 0, avgOrder: 0 },
      Premium: { customers: 0, revenue: 0, avgOrder: 0 },
      Regular: { customers: 0, revenue: 0, avgOrder: 0 },
      New: { customers: 0, revenue: 0, avgOrder: 0 }
    };

    customers.forEach((customer: any) => {
      const totalSpent = customer.attributes.total_spent || 0;
      const totalOrders = customer.attributes.orders?.data?.length || 0;
      const avgOrder = totalOrders > 0 ? totalSpent / totalOrders : 0;

      let segment = 'New';
      if (totalSpent > 1000) segment = 'VIP';
      else if (totalSpent > 500) segment = 'Premium';
      else if (totalOrders > 5) segment = 'Regular';

      segments[segment as keyof typeof segments].customers++;
      segments[segment as keyof typeof segments].revenue += totalSpent;
    });

    // Calculate average orders
    Object.keys(segments).forEach(segment => {
      const seg = segments[segment as keyof typeof segments];
      seg.avgOrder = seg.customers > 0 ? seg.revenue / seg.customers : 0;
    });

    return Object.entries(segments).map(([segment, data]) => ({
      segment,
      customers: data.customers,
      revenue: data.revenue,
      avgOrder: data.avgOrder
    }));
  };

  const generateTimeBreakdown = (orders: any[], start: Date, end: Date) => {
    const breakdown = [];
    const current = new Date(start);
    
    while (current <= end) {
      const weekEnd = new Date(current);
      weekEnd.setDate(weekEnd.getDate() + 6);
      if (weekEnd > end) weekEnd.setTime(end.getTime());
      
      const weekOrders = orders.filter((order: any) => {
        const orderDate = new Date(order.attributes.createdAt);
        return orderDate >= current && orderDate <= weekEnd;
      });
      
      const revenue = weekOrders.reduce((sum: number, order: any) => sum + (order.attributes.total_amount || 0), 0);
      
      breakdown.push({
        period: `${current.toLocaleDateString()} - ${weekEnd.toLocaleDateString()}`,
        revenue: revenue,
        orders: weekOrders.length
      });
      
      current.setDate(current.getDate() + 7);
    }
    
    return breakdown;
  };

  // Update useEffect to regenerate report when filters change
  useEffect(() => {
    if (startDate && endDate) {
      generateReport();
    }
  }, [reportType, period, startDate, endDate]);

  const currentReport = reportData || {
    title: 'Loading...',
    current: 0,
    previous: 0,
    change: 0,
    data: []
  };

  const handleExportReport = () => {
    // In real app, this would export the report
    alert(`Exporting ${reportType} report`);
  };

  if (loading && !reportData) {
    return (
      <div>
        <PageHeader>
          <div>
            <PageTitle>Reports & Analytics</PageTitle>
            <PageSubtitle>Business intelligence and performance metrics</PageSubtitle>
          </div>
        </PageHeader>
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <PageHeader>
        <div>
          <PageTitle>Reports & Analytics</PageTitle>
          <PageSubtitle>Business intelligence and performance metrics</PageSubtitle>
        </div>
        <HeaderActions>
          <ActionButton onClick={handleExportReport}>
            <Download size={16} />
            Export
          </ActionButton>
          <PrimaryButton onClick={generateReport}>
            <BarChart3 size={16} />
            Generate Report
          </PrimaryButton>
        </HeaderActions>
      </PageHeader>

      {/* Report Controls */}
      <ReportControls>
        <ControlsGrid>
          <ControlGroup>
            <Label>Report Type</Label>
            <Select
              value={reportType}
              onChange={(e) => setReportType(e.target.value)}
            >
              <option value="sales">Sales Report</option>
              <option value="inventory">Inventory Report</option>
              <option value="customers">Customer Report</option>
            </Select>
          </ControlGroup>

          <ControlGroup>
            <Label>Time Period</Label>
            <Select
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
            >
              <option value="7d">Last 7 Days</option>
              <option value="30d">Last 30 Days</option>
              <option value="90d">Last 90 Days</option>
              <option value="1y">Last Year</option>
              <option value="custom">Custom Range</option>
            </Select>
          </ControlGroup>

          {period === 'custom' && (
            <>
              <ControlGroup>
                <Label>Start Date</Label>
                <DateInput
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </ControlGroup>
              <ControlGroup>
                <Label>End Date</Label>
                <DateInput
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                />
              </ControlGroup>
            </>
          )}

          <div style={{ display: 'flex', alignItems: 'end' }}>
            <ActionButton onClick={generateReport}>
              <Filter size={16} />
              Apply Filters
            </ActionButton>
          </div>
        </ControlsGrid>
      </ReportControls>

      {/* Key Metrics */}
      <ReportGrid>
        <ReportCard>
          <ReportCardHeader>
            <div>
              <ReportCardTitle>Total Revenue</ReportCardTitle>
              <ReportCardSubtitle>Current period</ReportCardSubtitle>
            </div>
            <TrendingUp size={20} color="var(--success-500)" />
          </ReportCardHeader>
          <ReportCardValue>${metrics.totalRevenue.toLocaleString()}</ReportCardValue>
          <ReportCardChange $positive={metrics.revenueChange > 0}>
            {metrics.revenueChange > 0 ? '↗' : '↘'}
            {Math.abs(metrics.revenueChange).toFixed(1)}% from previous period
          </ReportCardChange>
        </ReportCard>

        <ReportCard>
          <ReportCardHeader>
            <div>
              <ReportCardTitle>Total Orders</ReportCardTitle>
              <ReportCardSubtitle>Current period</ReportCardSubtitle>
            </div>
            <ShoppingCart size={20} color="var(--primary-500)" />
          </ReportCardHeader>
          <ReportCardValue>{metrics.totalOrders.toLocaleString()}</ReportCardValue>
          <ReportCardChange $positive={metrics.ordersChange > 0}>
            {metrics.ordersChange > 0 ? '↗' : '↘'}
            {Math.abs(metrics.ordersChange).toFixed(1)}% from previous period
          </ReportCardChange>
        </ReportCard>

        <ReportCard>
          <ReportCardHeader>
            <div>
              <ReportCardTitle>Active Products</ReportCardTitle>
              <ReportCardSubtitle>In inventory</ReportCardSubtitle>
            </div>
            <Package size={20} color="var(--warning-500)" />
          </ReportCardHeader>
          <ReportCardValue>{metrics.activeProducts.toLocaleString()}</ReportCardValue>
          <ReportCardChange $positive={metrics.productsChange > 0}>
            {metrics.productsChange > 0 ? '↗' : '↘'}
            {Math.abs(metrics.productsChange).toFixed(1)}% from previous period
          </ReportCardChange>
        </ReportCard>

        <ReportCard>
          <ReportCardHeader>
            <div>
              <ReportCardTitle>Customers</ReportCardTitle>
              <ReportCardSubtitle>Total active</ReportCardSubtitle>
            </div>
            <Users size={20} color="var(--success-500)" />
          </ReportCardHeader>
          <ReportCardValue>{metrics.totalCustomers.toLocaleString()}</ReportCardValue>
          <ReportCardChange $positive={metrics.customersChange > 0}>
            {metrics.customersChange > 0 ? '↗' : '↘'}
            {Math.abs(metrics.customersChange).toFixed(1)}% from previous period
          </ReportCardChange>
        </ReportCard>
      </ReportGrid>

      {/* Chart Placeholder */}
      <ReportCard>
        <ReportCardHeader>
          <div>
            <ReportCardTitle>{currentReport.title}</ReportCardTitle>
            <ReportCardSubtitle>Performance overview</ReportCardSubtitle>
          </div>
        </ReportCardHeader>
        <ChartPlaceholder>
          <BarChart3 size={48} />
          <div style={{ marginLeft: '1rem' }}>
            <div>Interactive Chart</div>
            <div style={{ fontSize: '0.875rem', opacity: 0.7 }}>Would display here in production</div>
          </div>
        </ChartPlaceholder>
      </ReportCard>

      {/* Data Table */}
      <DataTable>
        <h3 style={{ marginBottom: '1rem', color: 'var(--text-primary)' }}>Detailed Data</h3>
        <Table>
          <TableHeader>
            <tr>
              {reportType === 'sales' && (
                <>
                  <TableHeaderCell>Period</TableHeaderCell>
                  <TableHeaderCell>Revenue</TableHeaderCell>
                  <TableHeaderCell>Orders</TableHeaderCell>
                </>
              )}
              {reportType === 'inventory' && (
                <>
                  <TableHeaderCell>Product</TableHeaderCell>
                  <TableHeaderCell>Current Stock</TableHeaderCell>
                  <TableHeaderCell>Cost Price</TableHeaderCell>
                  <TableHeaderCell>Status</TableHeaderCell>
                </>
              )}
              {reportType === 'customers' && (
                <>
                  <TableHeaderCell>Segment</TableHeaderCell>
                  <TableHeaderCell>Customers</TableHeaderCell>
                  <TableHeaderCell>Revenue</TableHeaderCell>
                  <TableHeaderCell>Avg. Order</TableHeaderCell>
                </>
              )}
            </tr>
          </TableHeader>
          <tbody>
            {currentReport.data.map((item: any, index: number) => (
              <TableRow key={index}>
                {reportType === 'sales' && (
                  <>
                    <TableCell>{item.period}</TableCell>
                    <TableCell>${item.revenue.toLocaleString()}</TableCell>
                    <TableCell>{item.orders}</TableCell>
                  </>
                )}
                {reportType === 'inventory' && (
                  <>
                    <TableCell>{item.product}</TableCell>
                    <TableCell>{item.stock}</TableCell>
                    <TableCell>${item.cost?.toLocaleString() || '0'}</TableCell>
                    <TableCell>{item.status}</TableCell>
                  </>
                )}
                {reportType === 'customers' && (
                  <>
                    <TableCell>{item.segment}</TableCell>
                    <TableCell>{item.customers}</TableCell>
                    <TableCell>${item.revenue.toLocaleString()}</TableCell>
                    <TableCell>${item.avgOrder.toFixed(2)}</TableCell>
                  </>
                )}
              </TableRow>
            ))}
            {currentReport.data.length === 0 && (
              <TableRow>
                <TableCell colSpan={4} style={{ textAlign: 'center', color: 'var(--text-tertiary)' }}>
                  No data available for the selected period
                </TableCell>
              </TableRow>
            )}
          </tbody>
        </Table>
      </DataTable>
    </div>
  );
};