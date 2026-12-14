import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';
import { ThemeProvider as StyledThemeProvider, createGlobalStyle } from 'styled-components';
import { useTheme } from './contexts/ThemeContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import Dashboard from './pages/Dashboard';
import Leaderboard from './pages/Leaderboard';
import Badges from './pages/Badges';
import Profile from './pages/Profile';
import Dev from './pages/Dev';
import Estatisticas from './pages/Estatisticas';
import Mapa from './pages/Mapa';
import Explorer from './pages/Explorer';
import GeoTerms from './pages/GeoTerms';
import LoadingSpinner from './components/LoadingSpinner';
import Sinaletica from './pages/Sinaletica';

import { supabase } from './supabaseClient';
import AnnouncementPopup from './components/AnnouncementPopup';
// Pop-up do próximo marco - COMENTADO: estava sobrepondo elementos no celular
// Vamos usar o componente EVSMilestoneProgress na Home page em vez do pop-up
// import EVSMilestoneTracker from './components/EVSMilestoneTracker';

// Componente para rotas protegidas
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  
  if (loading) {
    return <LoadingSpinner />;
  }
  
  return isAuthenticated ? children : <Navigate to="/login" />;
};

// Componente para rotas de administrador
const AdminRoute = ({ children }) => {
  const { isAuthenticated, loading, user } = useAuth();
  const [isAdmin, setIsAdmin] = useState(false);
  const [checking, setChecking] = useState(true);
  
  useEffect(() => {
    const checkAdminStatus = async () => {
      if (!user) {
        setIsAdmin(false);
        setChecking(false);
        return;
      }

      try {
        const { data: profile, error } = await supabase
          .from('profiles')
          .select('is_admin')
          .eq('user_id', user.id)
          .single();

        if (error) throw error;
        setIsAdmin(profile?.is_admin || false);
      } catch (error) {
        console.error('Erro ao verificar status de admin:', error);
        setIsAdmin(false);
      } finally {
        setChecking(false);
      }
    };

    if (isAuthenticated) {
      checkAdminStatus();
    } else {
      setChecking(false);
    }
  }, [user, isAuthenticated]);

  if (loading || checking) {
    return <LoadingSpinner />;
  }
  
  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }
  
  if (!isAdmin) {
    return <Navigate to="/dashboard" />;
  }
  
  return children;
};

const RankingRoute = ({ children }) => {
  const { user } = useAuth();
  const [permission, setPermission] = useState(null);
  useEffect(() => {
    let active = true;
    setPermission(null);
    if (!user?.id) return;
    supabase.from('profiles').select('ranking_enabled').eq('user_id', user.id).single()
      .then(({data,error}) => { if(active) setPermission({userId:user.id, allowed: !error && data?.ranking_enabled === true}); })
      .catch(() => { if(active) setPermission({userId:user.id, allowed:false}); });
    return () => { active = false; };
  }, [user?.id]);
  if (!permission || permission.userId !== user?.id) return <LoadingSpinner />;
  return permission.allowed ? children : <Navigate to="/dashboard" replace />;
};

const GlobalStyle = createGlobalStyle`
  body {
    background: ${({ theme }) => theme.background};
    color: ${({ theme }) => theme.text};
    transition: background 0.3s, color 0.3s;
  }
`;

function App() {
  const { loading } = useAuth();
  const { theme, themeName } = useTheme();

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <StyledThemeProvider theme={theme}>
      <GlobalStyle />

        <div className="App" data-appearance={themeName}>
          <Navbar />
          <AnnouncementPopup />
          {/* Pop-up do próximo marco - COMENTADO: estava sobrepondo elementos no celular */}
          {/* <EVSMilestoneTracker /> */}
          {/* EVSMilestoneProgress agora está na Home page */}

          <main style={{ paddingTop: '80px', minHeight: 'calc(100vh - 80px)' }}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password" element={<ResetPassword />} />
              <Route 
                path="/dashboard" 
                element={
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/leaderboard" 
                element={
                  <ProtectedRoute>
                    <RankingRoute><Leaderboard /></RankingRoute>
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/badges" 
                element={
                  <ProtectedRoute>
                    <Badges />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/estatisticas" 
                element={
                  <ProtectedRoute>
                    <Estatisticas />
                  </ProtectedRoute>
                } 
              />
              <Route path="/termos-geograficos" element={<GeoTerms />} />
              {process.env.REACT_APP_SUPABASE_URL === 'https://pemitpmighbwlsapgtcy.supabase.co' && <Route path="/explorer" element={<ProtectedRoute><Explorer /></ProtectedRoute>} />}
              <Route path="/mapa" element={<ProtectedRoute><Mapa /></ProtectedRoute>} />
              <Route 
                path="/profile" 
                element={
                  <ProtectedRoute>
                    <Profile />
                  </ProtectedRoute>
                } 
              />
              <Route path="/chat" element={<Navigate to="/dashboard" replace />} />
              <Route path="/loja" element={<Navigate to="/dashboard" replace />} />
              <Route 
                path="/sinaletica" 
                element={
                  <ProtectedRoute>
                    <Sinaletica />
                  </ProtectedRoute>
                } 
              />
              <Route path="/votacao-mascote" element={<Navigate to="/dashboard" replace />} />

              <Route 
                path="/dev" 
                element={
                  <AdminRoute>
                    <Dev />
                  </AdminRoute>
                } 
              />
              <Route path="/multimidia" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </main>
        </div>

    </StyledThemeProvider>
  );
}

export default App; 