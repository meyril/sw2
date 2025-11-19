// src/components/Settings.tsx

import { FaUserEdit, FaBell, FaSignOutAlt, FaInfoCircle} from 'react-icons/fa';
import { type IconType } from 'react-icons';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom'; // 💡 Link 임포트 추가
import '../css/Settings.css'; 

// 🚨 SettingItem Props 타입 정의: 'to' prop 추가
interface SettingItemProps {
    icon: IconType;
    label: string;
    to?: string; // 💡 라우팅 경로를 위한 'to' prop 추가
    onClick?: () => void;
}

function Settings() {
    // 🔑 useAuth에서 로그아웃 함수를 가져옵니다.
    const { logout } = useAuth();
    const navigate = useNavigate();

    // 💡 로그아웃 처리 함수
    const handleLogout = () => {
        // 1. AuthContext의 logout 함수 실행 (상태 초기화 및 localStorage 제거)
        logout(); 
        // 2. 홈 또는 로그인 화면으로 리다이렉트
        navigate('/', { replace: true }); 
    };
    
    return (
        <div className="page-container settings-page-container">
            <h2 className="header">설정 ⚙️</h2>

            <div className="settings-group">
                <h3 className="settings-title">계정 관리</h3>
                {/* 🚨 프로필 수정 항목에 '/profile' 경로 연결 */}
                <SettingItem 
                    icon={FaUserEdit} 
                    label="프로필 수정" 
                    to="/profile" // 💡 연결 완료
                />
                <SettingItem icon={FaBell} label="알림 설정" to="/settings/notifications" />
            </div>

            <div className="settings-group">
                <h3 className="settings-title">앱 정보</h3>
                <SettingItem icon={FaInfoCircle} label="버전 정보 (v1.0.0)" />
            </div>

            {/* 🔑 onClick 핸들러를 추가하여 handleLogout 함수를 연결합니다. */}
            <button className="logout-button" onClick={handleLogout}>
                <FaSignOutAlt className="logout-icon"/> 로그아웃
            </button>
            
            <div className="nav-padding-space"></div>
        </div>
    );
}

// 🚨 SettingItem 컴포넌트 수정: 'to' prop을 받아 Link 컴포넌트로 렌더링
const SettingItem = ({ icon: Icon, label, to, onClick }: SettingItemProps) => {
    // 'to' prop이 있을 경우 Link 컴포넌트로 래핑
    if (to) {
        return (
            <Link to={to} className="setting-item">
                <Icon size={20} className="setting-icon"/>
                <span className="setting-label">{label}</span>
                <span className="setting-arrow">&gt;</span>
            </Link>
        );
    }
    
    // 'to' prop이 없고 onClick이 있을 경우 button처럼 작동하는 div (또는 onClick이 없는 일반 div)
    return (
        <div className="setting-item" onClick={onClick} role={onClick ? "button" : undefined}>
            <Icon size={20} className="setting-icon"/>
            <span className="setting-label">{label}</span>
            <span className="setting-arrow">&gt;</span>
        </div>
    );
};

export default Settings;