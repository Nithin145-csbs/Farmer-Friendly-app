import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import PrivateRoute from './components/PrivateRoute';

import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Marketplace from './pages/Marketplace';
import Advisory from './pages/Advisory';
import Dashboard from './pages/Dashboard';
import MyProducts from './pages/MyProducts';
import CropRecords from './pages/CropRecords';
import FarmerOrders from './pages/FarmerOrders';
import MyOrders from './pages/MyOrders';
import AdminPanel from './pages/AdminPanel';

export default function App() {
  return (
    <div className="app-shell">
      <Navbar />
      <main style={{ flex: 1 }}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/marketplace" element={<Marketplace />} />
          <Route path="/advisory" element={<Advisory />} />

          <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />

          <Route path="/my-products" element={<PrivateRoute roles={['FARMER']}><MyProducts /></PrivateRoute>} />
          <Route path="/crop-records" element={<PrivateRoute roles={['FARMER']}><CropRecords /></PrivateRoute>} />
          <Route path="/farmer-orders" element={<PrivateRoute roles={['FARMER']}><FarmerOrders /></PrivateRoute>} />

          <Route path="/my-orders" element={<PrivateRoute roles={['BUYER']}><MyOrders /></PrivateRoute>} />

          <Route path="/admin" element={<PrivateRoute roles={['ADMIN']}><AdminPanel /></PrivateRoute>} />

          <Route path="*" element={<Home />} />
        </Routes>
      </main>
    </div>
  );
}
