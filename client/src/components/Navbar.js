import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../supabaseClient';
import styled from 'styled-components';
import { useEVTimer } from '../contexts/EVTimerContext';
import OfflineIndicator from './OfflineIndicator';

const Nav = styled.nav`
 position:fixed; inset:0 0 auto; height:80px; z-index:1000; display:flex; align-items:center; justify-content:space-between; gap:12px; padding:0 20px; background:var(--app-card); color:var(--app-text); border-bottom:1px solid var(--app-border); font-family: var(--app-font);
`;
const LogoContainer = styled(Link)`display:flex; align-items:center; gap:8px; text-decoration:none; color:var(--app-text); font-weight:750; white-space:nowrap;`;
const LogoImage = styled.img`height:38px; width:auto;`;
const NavLinks = styled.div`display:flex; align-items:center; gap:4px; @media(max-width:1000px){display:none;}`;
const NavLink = styled(Link)`font:inherit; font-size:14px; font-weight:600; color:${p=>p.active?'var(--app-accent)':'var(--app-muted)'}; background:${p=>p.active?'var(--app-soft)':'transparent'}; text-decoration:none; padding:10px; border-radius:calc(10px * var(--app-roundness, 1)); &:hover{background:var(--app-soft);}`;
const UserSection = styled.div`display:flex; align-items:center; gap:12px;`;
const UserInfo = styled.div`display:flex; align-items:center; gap:8px; @media(max-width:1000px){display:none;}`;
const Avatar = styled.div`background:var(--app-soft); border-radius:50%; padding:8px;`;
const Username = styled.span`font-size:14px; font-weight:600;`;
const LogoutBtn = styled.button`font:inherit; border:1px solid var(--app-border); border-radius:calc(10px * var(--app-roundness, 1)); background:var(--app-card); color:var(--app-accent); padding:9px 14px; cursor:pointer;`;
const AuthButtons = styled.div`display:flex; gap:8px;`;
const AuthBtn = styled(NavLink)`border:1px solid var(--app-border);`;
const MobileMenu = styled.div`display:none; @media(max-width:1000px){display:block;}`;
const MobileMenuBtn = styled.button`font:inherit; background:var(--app-card); color:var(--app-accent); border:1px solid var(--app-border); border-radius:calc(10px * var(--app-roundness, 1)); padding:9px; cursor:pointer;`;
const MobileMenuContent = styled.div`position:absolute; top:80px; right:0; left:0; background:var(--app-card); border-bottom:1px solid var(--app-border); display:${p=>p.open?'flex':'none'}; flex-direction:column; padding:16px; gap:6px;`;
const BottomNav = styled.div`display:none; @media(max-width:1000px){display:grid; grid-template-columns:repeat(${p=>p.count},minmax(0,1fr)); position:fixed; bottom:0; left:0; right:0; background:var(--app-card); border-top:1px solid var(--app-border); padding:6px 4px calc(6px + env(safe-area-inset-bottom)); box-shadow:0 -4px 20px #183c3710; & a{text-align:center; font-size:12px; padding:8px 2px;}}`;
const avatars = [
  '👤', '👨', '👩', '🧑', '👨‍🦰', '👩‍🦰', '👨‍🦱', '👩‍🦱',
  '👨‍🦲', '👩‍🦲', '👨‍🦳', '👩‍🦳', '👴', '👵', '🧓', '👶'
];

const Navbar = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [profile, setProfile] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [badgesVisible, setBadgesVisible] = useState(true);
  const [leaderboardVisible, setLeaderboardVisible] = useState(true);
  const { timer: evTimer, formatTime } = useEVTimer();

  useEffect(() => {
    const fetchProfile = async () => {
      if (user) {
        try {
          const { data, error } = await supabase
            .from('profiles')
            .select('*') // Select all to get username, avatar_url, ev_interval_minutes, sound_enabled
            .eq('user_id', user.id)
            .maybeSingle(); // Use maybeSingle for robust error handling

          if (error) {
            console.error('Erro detalhado ao carregar perfil:', error);
            return;
          }

          if (data) {
            setProfile(data);
            setIsAdmin(data.is_admin || false);
          } else {
            const nickname = user.user_metadata?.nickname || `Participante ${user.id.slice(0, 8)}`;
            const avatar_id = user.user_metadata?.avatar_id || 1;

            const { data: newProfile, error: createError } = await supabase
              .from('profiles')
              .insert({
                user_id: user.id,
                username: nickname,
                full_name: nickname,
                avatar_url: `avatar_${avatar_id}.png`,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
              })
              .select()
              .single();

            if (createError) {
              console.error('Erro ao criar perfil:', createError);
            } else {
              setProfile(newProfile);
            }
          }
        } catch (err) {
          console.error('Erro inesperado ao carregar perfil:', err);
        }
      }
    };
    fetchProfile();
  }, [user]);

  useEffect(() => {
    if (!isAuthenticated) return;
    Promise.all(['badges_visible', 'leaderboard_visible'].map(p_key =>
      supabase.rpc('get_system_setting', { p_key })
    )).then(([badges, ranking]) => {
      if (!badges.error) setBadgesVisible(badges.data === 'true');
      if (!ranking.error) setLeaderboardVisible(ranking.data === 'true');
    });
  }, [isAuthenticated]);

  useEffect(() => {
    const onPreference = e => {
      if (e.detail?.userId === user?.id) setProfile(prev => prev ? {...prev, ranking_enabled: e.detail.enabled} : prev);
    };
    window.addEventListener('ranking-preference-changed', onPreference);
    return () => window.removeEventListener('ranking-preference-changed', onPreference);
  }, [user?.id]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const showExplorer=(process.env.REACT_APP_SUPABASE_URL === 'https://pemitpmighbwlsapgtcy.supabase.co') && profile?.user_id===user?.id && profile?.show_explorer===true;
  const showMap=profile?.user_id===user?.id && profile?.show_map===true;
  const showSinaletica=profile?.user_id===user?.id && profile?.show_sinaletica===true;
  const bottomLinks=[['/dashboard','⚡ EV'],...(showSinaletica?[['/sinaletica','🌀 Sinalética']]:[]),['/estatisticas','Progresso'],...(showMap?[['/mapa','Mapa']]:[]),...(showExplorer?[['/explorer','Explorer']]:[]),['/profile','Perfil']];
  useEffect(()=>{
    const update=e=>{if(e.detail?.userId===user?.id && ['show_map','show_sinaletica','show_explorer'].includes(e.detail.key))setProfile(p=>p?.user_id===user.id?{...p,[e.detail.key]:e.detail.value}:p);};
    window.addEventListener('menu-preference-changed',update);
    return ()=>window.removeEventListener('menu-preference-changed',update);
  },[user?.id]);
  const isActive = (path) => location.pathname === path;

  // Função para fechar o menu mobile quando um link é clicado
  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
  };

  // Extrair o emoji do avatar_url
  const getAvatarEmoji = () => {
    if (!profile?.avatar_url) {
      return avatars[0];
    }
    const match = profile.avatar_url.match(/avatar_(\d+)\.png/);
    const idx = match ? parseInt(match[1], 10) - 1 : 0;
    return avatars[idx] || avatars[0];
  };

  return (
    <Nav>
              <LogoContainer to="/">
          <LogoImage src="/assets/boneco1.png" alt="Logo" />
          <span>20 EVS a DAY</span>
        </LogoContainer>
      
      {isAuthenticated ? (
        <>
          <NavLinks>
            <NavLink to="/dashboard" active={isActive('/dashboard')}>
              ⚡ EV
            </NavLink>
            {showSinaletica && <NavLink to="/sinaletica" active={isActive('/sinaletica')}>
              🌀 Sinalética
            </NavLink>}
            <NavLink to="/estatisticas" active={isActive('/estatisticas')}>
              Progresso
            </NavLink>
            {showExplorer && <NavLink to="/explorer" active={isActive('/explorer')} onClick={closeMobileMenu}>EV Explorer</NavLink>}
            {showMap && <NavLink to="/mapa" active={isActive('/mapa')}>Mapa</NavLink>}
            {profile?.user_id === user?.id && profile?.ranking_enabled === true && (isAdmin || leaderboardVisible) && (
              <NavLink to="/leaderboard" active={isActive('/leaderboard')}>
                Ranking
              </NavLink>
            )}
            {(isAdmin || badgesVisible) && (
              <NavLink to="/badges" active={isActive('/badges')}>
                Conquistas
              </NavLink>
            )}
            
            
            
            
            
            
            <NavLink to="/profile" active={isActive('/profile')}>
              Perfil
            </NavLink>
            {isAdmin && (
              <NavLink to="/dev" active={isActive('/dev')}>
                🔧 Dev
              </NavLink>
            )}
          </NavLinks>
          
          <UserSection>
            <OfflineIndicator />
            <UserInfo>
              <Avatar>{getAvatarEmoji()}</Avatar>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
                <Username>{profile?.username || 'Carregando...'}</Username>
                <span style={{ fontFamily: 'system-ui, sans-serif', fontSize: 10, color: '#6a6a6a', marginTop: 2 }}>
                  Próximo EV: {formatTime(evTimer)}
                </span>
              </div>
            </UserInfo>
            <LogoutBtn onClick={handleLogout}>Sair</LogoutBtn>
          </UserSection>
          
          <MobileMenu>
            <MobileMenuBtn aria-label="Mais opções" aria-expanded={mobileMenuOpen} onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
              ☰
            </MobileMenuBtn>
            <MobileMenuContent open={mobileMenuOpen}>
              <NavLink to="/dashboard" active={isActive('/dashboard')} onClick={closeMobileMenu}>
                ⚡ EV
              </NavLink>
            {showSinaletica && <NavLink to="/sinaletica" active={isActive('/sinaletica')} onClick={closeMobileMenu}>
                🌀 Sinalética
              </NavLink>}
            <NavLink to="/estatisticas" active={isActive('/estatisticas')} onClick={closeMobileMenu}>Progresso</NavLink>
            {showExplorer && <NavLink to="/explorer" active={isActive('/explorer')} onClick={closeMobileMenu}>EV Explorer</NavLink>}
            {showMap && <NavLink to="/mapa" active={isActive('/mapa')} onClick={closeMobileMenu}>Mapa</NavLink>}
              {profile?.user_id === user?.id && profile?.ranking_enabled === true && (isAdmin || leaderboardVisible) && (
                <NavLink to="/leaderboard" active={isActive('/leaderboard')} onClick={closeMobileMenu}>
                  Ranking
                </NavLink>
              )}
              {(isAdmin || badgesVisible) && (
                <NavLink to="/badges" active={isActive('/badges')} onClick={closeMobileMenu}>
                  Conquistas
                </NavLink>
              )}
              
              
              
              
              
              
              <NavLink to="/profile" active={isActive('/profile')} onClick={closeMobileMenu}>
                Configurações
              </NavLink>
              {isAdmin && (
                <NavLink to="/dev" active={isActive('/dev')} onClick={closeMobileMenu}>
                  🔧 Dev
                </NavLink>
              )}
              <LogoutBtn onClick={() => { closeMobileMenu(); handleLogout(); }}>Sair</LogoutBtn>
            </MobileMenuContent>
          </MobileMenu>
          <BottomNav count={bottomLinks.length}>{bottomLinks.map(([path,label]) => <NavLink key={path} to={path} active={isActive(path)} onClick={closeMobileMenu}>{label}</NavLink>)}</BottomNav>
        </>
      ) : (
        <AuthButtons>
          <AuthBtn to="/login">Entrar</AuthBtn>
          <AuthBtn to="/register">Cadastrar</AuthBtn>
        </AuthButtons>
      )}
    </Nav>
  );
};

export default Navbar; 