import { Route, Routes, Navigate, Link } from "react-router-dom";
import Dashboard from "./pages/Dashbord";
import HomDashboard from "./Components/HomDashbord";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

// Dashboard pages
import AddMedicine from "./Components/AddMedicine";
import ListMedicines from "./Components/ListMedicines";
import EditMedicine from "./Components/EditMedicine";
import ListUsers from "./Components/ListUsers"; // ✅ renamed from ListCustomers

// Auth/customer pages
import RegisterCustomer from "./pages/RegisterCustomer";
import LoginCustomer from "./pages/LoginCustomer";

// Shop pages
import Home from "./pages/Home";
import Products from "./pages/Products";
import CartPage from "./pages/CartPage";
import CheckoutPage from "./pages/CheckoutPage";

// Orders (customer)
import MyOrders from "./pages/MyOrders";
import OrderDetails from "./pages/OrderDetails";
import OrderSuccess from "./pages/OrderSuccess";

// Admin Orders list (table)
import OrdersList from "./Components/OrdersList";

// Reports + Settings pages
import Reports from "./pages/Reports";
import Settings from "./pages/Settings";

// Protected Route + Profile
import ProtectedRoute from "./Components/ProtectedRoute";
import Profile from "./pages/Profile";
import ListCustomers from "./pages/ListCustomers";
import Services from "./Components/Services";
import Header from "./Components/Header";
import Footer from "./Components/Footer";
import About from "./pages/About";
import Contact from "./pages/Contact";

function NotFound() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center text-center p-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">404 — Page Not Found</h1>
        <p className="text-gray-600 mb-4">
          The page you’re looking for doesn’t exist.
        </p>
        <Link
          to="/"
          className="inline-block bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700"
        >
          Go Home
        </Link>
      </div>
    </div>
  );
}

function App() {
  return (
    <>

      <Routes>
        {/* Public routes */}
        <Route path="/" element={<Home />} />
        <Route path="/services" element={<Services/>}/>
        <Route path="/products" element={<Products />} />
        <Route path="/about" element={<About/>} />
        <Route path="/contact" element={<Contact/>} />


        <Route path="/cart" element={<CartPage />} />
        <Route path="/customer/register" element={<RegisterCustomer />} />
        <Route path="/customer/login" element={<LoginCustomer />} />
     
        {/* Customer protected */}
        <Route
          path="/profile"
          element={
            <ProtectedRoute allowedRoles={["customer", "user", "admin"]}>
              <Profile />
            </ProtectedRoute>
          }
        />
        <Route
          path="/checkout"
          element={
            <ProtectedRoute allowedRoles={["customer", "user", "admin"]}>
              <CheckoutPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/order-success"
          element={
            <ProtectedRoute allowedRoles={["customer", "user", "admin"]}>
              <OrderSuccess />
            </ProtectedRoute>
          }
        />

        {/* Customer orders */}
        <Route
          path="/my-orders"
          element={
            <ProtectedRoute allowedRoles={["customer", "user", "admin"]}>
              <MyOrders />
            </ProtectedRoute>
          }
        />
        <Route
          path="/orders/:id"
          element={
            <ProtectedRoute allowedRoles={["customer", "user", "admin"]}>
              <OrderDetails />
            </ProtectedRoute>
          }
        />

        {/* Dashboard (user + admin only) */}
        <Route
          path="/dashbord"
          element={
            <ProtectedRoute allowedRoles={["user", "admin"]}>
              <Dashboard />
            </ProtectedRoute>
          }
        >
          <Route index element={<HomDashboard />} />
          <Route path="AddMedicine" element={<AddMedicine />} />
          <Route path="ListMedicines" element={<ListMedicines />} />
          <Route path="medicines/edit/:id" element={<EditMedicine />} />
          <Route path="ListCustomers" element={<ListCustomers/>}/>

          <Route path="ListUsers" element={<ListUsers />} /> {/* ✅ updated */}

          {/* Admin only routes */}
          <Route
            path="orders"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <OrdersList />
              </ProtectedRoute>
            }
          />
          <Route
            path="reports"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <Reports />
              </ProtectedRoute>
            }
          />
          <Route
            path="settings"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <Settings />
              </ProtectedRoute>
            }
          />
        </Route>

        {/* 404 fallback */}
        <Route path="*" element={<NotFound />} />
      </Routes>

      <ToastContainer position="top-right" autoClose={2500} closeOnClick />
    </>
  );
}

export default App;
