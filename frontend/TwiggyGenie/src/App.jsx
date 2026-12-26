
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import { AuthProvider, useAuth } from "./context/AuthContext";

import AppLayout from "./components/layout/AppLayout";
import Register from "./pages/Register";
import Login from "./pages/Login";

// Protect pages that require authentication
function ProtectedRoute ( { children } )
{
  const { token, loading } = useAuth();

  if ( loading )
  {
    return (
      <div className="min-h-screen bg-[#F2E8DA] flex items-center justify-center">
        <div className="text-[#382418] font-medium">
          Loading Twiggy Genie...
        </div>
      </div>
    );
  }

  return token ? children : <Navigate to="/login" replace />;
}

// Redirect authenticated users away from login/register
function PublicRoute ( { children } )
{
  const { token } = useAuth();

  return token ? <Navigate to="/chat" replace /> : children;
}

function AppRoutes ()
{
  return (
    <Routes>
      <Route
        path="/"
        element={ <Navigate to="/chat" replace /> }
      />

      <Route
        path="/register"
        element={
          <PublicRoute>
            <Register />
          </PublicRoute>
        }
      />

      <Route
        path="/login"
        element={
          <PublicRoute>
            <Login />
          </PublicRoute>
        }
      />

      <Route
        path="/chat"
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      />

      <Route
        path="*"
        element={ <Navigate to="/" replace /> }
      />
    </Routes>
  );
}

export default function App ()
{
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
