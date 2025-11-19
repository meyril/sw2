import { Routes, Route, Navigate } from 'react-router-dom';
import { MissionProvider } from './context/MissionContext';
import { useAuth } from './context/AuthContext'; 

import LoginForm from './components/LoginForm'; // 로그인 폼 컴포넌트 가정
import LandingPage from './components/LandingPage';
import RegisterForm from './components/RegisterForm';
import Dashboard from './components/Dashboard'; // 홈 화면
import MapPage from './components/MapPage'; // 지도 화면 (가게 정보)
import Ranking from './components/Ranking'; // 랭킹 화면
import Settings from './components/Settings'; // 설정 화면
import Shop from './components/shop';
import Profile from './components/Profile';
import MissionListPage from './components/MissionListPage'; 
import MissionDetailPage from './components/MissionDetailPage';
import BottomNav from './components/BottomNav';
import './App.css'

function App() {
  const { isLoggedIn } = useAuth();

  return (
    <div className="App">
      <MissionProvider>
        <main className="main-content">
          <Routes>
            {/*1. 홈 경로: 로그인 상태에 따라 랜딩 페이지 또는 대시보드를 보여줌*/}
            <Route path="/" element={
              isLoggedIn ? <Dashboard /> : <LandingPage /> 
            } />

            {/* 2. 로그인/회원가입 경로는 로그인 상태를 반전시켜 관리 */}
            <Route path="/login" element={
              isLoggedIn ? <Navigate to="/" replace /> : <LoginForm />
            } />
            <Route path="/register" element={
              isLoggedIn ? <Navigate to="/" replace /> : <RegisterForm /> // RegisterForm으로 대체
            } />
            
            {/* 3. 로그인 필수 경로: 다른 모든 주요 페이지는 로그인 없이는 접근 불가 */}
            <Route path="/ranking" element={
              isLoggedIn ? <Ranking /> : <Navigate to="/" replace /> // 비로그인 시 랜딩/로그인 화면으로 리다이렉트
            } />
            <Route path="/map" element={
              isLoggedIn ? <MapPage /> : <Navigate to="/" replace />
            } />
            <Route path="/shop" element={
              isLoggedIn ? <Shop /> : <Navigate to="/" replace />
            } />
            <Route path="/settings" element={
              isLoggedIn ? <Settings /> : <Navigate to="/" replace />
            } />
            <Route path="/profile" element={
              isLoggedIn ? <Profile /> : <Navigate to="/" replace />
            } />
            {/* 💡 미션 전체 목록 페이지 (전체보기 클릭 시) */}
            <Route path="/missions" element={
                isLoggedIn ? <MissionListPage /> : <Navigate to="/" replace />
            } />
            {/* 💡 미션 상세 페이지 (개별 블럭 클릭 시) */}
            <Route path="/missions/:missionId" element={
                isLoggedIn ? <MissionDetailPage /> : <Navigate to="/" replace />
            } />

            {/* 4. 존재하지 않는 경로 처리 (옵션) */}
            <Route path="*" element={<Navigate to="/" replace />} />
            
          </Routes>
        </main>
      </MissionProvider>

      {/* 💡 BottomNav: 로그인 되었을 때만 화면 하단에 표시 */}
      {isLoggedIn && <BottomNav />} 
    </div>
  );
}

export default App