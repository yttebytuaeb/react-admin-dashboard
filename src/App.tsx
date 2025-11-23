import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { Login } from './pages/auth/Login';
import { Dashboard } from './pages/dashboard/Dashboard';
import Products from './pages/products/Products';
import { Categories } from './pages/Categories';
import { ProductForm } from './pages/products/ProductForm';
import { Orders } from './pages/orders/Order';
import { OrderDetail } from './pages/orders/OrderDetailView';
import { OrderForm } from './pages/orders/OrderForm';
import { Customers } from './pages/customers/Customers';
import { Inventory } from './pages/inventory/Inventory';
import { Staff } from './pages/staff/Staff';
import { Reports } from './pages/report/Reports';
import { Settings } from './pages/setting/Setting';
import { Layout } from './components/layout/Layout';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { ErrorBoundary } from './components/ErrorBoundary';


function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <Routes>
            {/* Public Routes */}
            <Route path="/login" element={<Login />} />

            {/* Protected Routes */}
            <Route
              path="/*"
              element={
                <ProtectedRoute>
                  <Layout>
                    <Routes>
                      <Route path="/dashboard" element={<Dashboard />} />

                      <Route path="/products" element={<Products />} />
                      <Route path="/products/new" element={<ProductForm />} />
                      <Route path="/products/edit/:id" element={<ProductForm />} />
                      <Route path="/categories" element={<Categories />} />
                      <Route path="/inventory" element={<ErrorBoundary><Inventory /></ErrorBoundary>} />
                      <Route path="/reports" element={<Reports />} />
                      <Route path="/staff" element={<Staff />} />
                      <Route path="/settings" element={<Settings />} />

                      {/* All Authenticated Roles (Staff, Manager, Admin) */}
                      <Route path="/orders" element={<Orders />} />
                      <Route path="/orders/new" element={<OrderForm />} />
                      <Route path="/orders/:id" element={<OrderDetail />} />
                      <Route path="/customers" element={<Customers />} />

                      {/* Default redirect */}
                      <Route path="/" element={<Navigate to="/dashboard" replace />} />
                      <Route path="*" element={<Navigate to="/dashboard" replace />} />
                    </Routes>
                  </Layout>
                </ProtectedRoute>
              }
            />
          </Routes>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;