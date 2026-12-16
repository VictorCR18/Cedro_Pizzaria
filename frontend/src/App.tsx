import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'sonner';
import { Home } from './pages/Home';
import { Checkout } from './pages/Checkout';
import { OrderTracking } from './pages/OrderTracking';
import { MyOrders } from './pages/MyOrders';
import { AdminLayout } from './components/admin/AdminLayout';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { AdminLogin } from './pages/Admin/Login';
import { AdminDashboard } from './pages/Admin/Dashboard';
import { AdminOrders } from './pages/Admin/Orders';
import { AdminProducts } from './pages/Admin/Products';
import { AdminCategories } from './pages/Admin/Categories';
import { AdminSettings } from './pages/Admin/Settings';
import './index.css';

// Query Client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 2 * 60 * 1000, // 2 minutos
      gcTime: 5 * 60 * 1000, // 5 minutos
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/pedido/:id" element={<OrderTracking />} />
          <Route path="/meus-pedidos" element={<MyOrders />} />

          {/* Admin Login (Public) */}
          <Route path="/admin/login" element={<AdminLogin />} />

          {/* Protected Admin Routes */}
          <Route element={<ProtectedRoute><AdminLayout /></ProtectedRoute>}>
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/orders" element={<AdminOrders />} />
            <Route path="/admin/products" element={<AdminProducts />} />
            <Route path="/admin/categories" element={<AdminCategories />} />
            <Route path="/admin/settings" element={<AdminSettings />} />
            {/* <Route path="/admin/analytics" element={<AdminAnalytics />} /> */}
          </Route>
        </Routes>
        <Toaster
          position="bottom-right"
          toastOptions={{
            classNames: {
              toast: 'rounded-2xl border border-gray-100 shadow-strong',
              description: 'text-body-sm',
              actionButton: 'btn-secondary btn-sm',
              cancelButton: 'btn-ghost btn-sm',
            },
            duration: 4000,
          }}
        />
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;