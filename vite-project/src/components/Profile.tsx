// src/components/Profile.tsx

import { FaUserCircle, FaLeaf, FaCalendarAlt, FaStar, FaTrophy } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import '../css/Profile.css';
import { useAuth } from '../context/AuthContext';

// 🚨 나머지 하드코딩된 상세 회원 정보 (useAuth에서 가져오지 않는 부분)
const HARDCODED_ACTIVITY_DATA = {
    recentActivity: "2025년 11월 10일",
    missionsCompleted: 45,
    userRank: "플래티넘 그린", // 임의의 랭크
    email: "eco.warrior@example.com", // useAuth에 이메일이 없을 경우를 대비하여 하드코딩
};

function Profile() {
    // 💡 useAuth에서 isLoggedIn과 user 객체를 가져옵니다.
    const { isLoggedIn, user } = useAuth(); 

    if (!isLoggedIn) {
        // 비로그인 상태일 경우 로그인 유도
        return (
            <div className="page-container profile-container not-logged-in">
                <h2>로그인 필요</h2>
                <p>회원 상세 정보를 보려면 로그인이 필요합니다.</p>
                <Link to="/login" className="login-button-link">로그인</Link>
            </div>
        );
    }

    // 💡 1. useAuth에서 실제 유저 이름과 포인트를 가져옵니다.
    // user 객체가 확실히 존재하므로 (isLoggedIn 체크 후), optional chaining을 제거해도 됩니다.
    const username = user?.username || HARDCODED_ACTIVITY_DATA.email.split('@')[0];
    const totalPoints = user?.totalPoints || 0;
    
    // 💡 2. 나머지 정보를 하드코딩된 데이터에서 가져옵니다.
    const { 
        recentActivity, 
        missionsCompleted, 
        userRank,
        email
    } = HARDCODED_ACTIVITY_DATA;

    return (
        <div className="page-container profile-container">
            <h2 className="header">회원 프로필 상세</h2>
            
            <div className="profile-card">
                <FaUserCircle size={80} color="#4CAF50" className="profile-avatar" />
                {/* 💡 useAuth의 username 사용 */}
                <h3 className="profile-username">{username}</h3> 
                {/* user 객체에 이메일 정보가 있다면 user.email을 사용하고, 없다면 하드코딩된 이메일 사용 */}
                <p className="profile-email">{user?.email || email}</p> 
                
                {/* 등급 및 포인트 정보 */}
                <div className="profile-stats-summary">
                    <div className="stat-item rank-item">
                        <FaStar size={20} color="#FFD700" />
                        <span className="stat-value">{userRank}</span>
                        <span className="stat-label">회원 등급</span>
                    </div>
                    <div className="stat-item point-item">
                        <FaLeaf size={20} color="#4CAF50" />
                        {/* 💡 useAuth의 totalPoints 사용 */}
                        <span className="stat-value">{totalPoints.toLocaleString()} P</span> 
                        <span className="stat-label">총 포인트</span>
                    </div>
                </div>
            </div>

            {/* 상세 활동 내역 */}
            <div className="activity-details section-card">
                <h4 className="section-title">활동 상세 정보</h4>
                <div className="detail-row">
                    <FaCalendarAlt size={18} color="#9C27B0" />
                    <span className="detail-label">최근 활동일자</span>
                    <span className="detail-value">{recentActivity}</span>
                </div>
                <div className="detail-row">
                    <FaTrophy size={18} color="#00BCD4" />
                    <span className="detail-label">완료 미션 수</span>
                    <span className="detail-value">{missionsCompleted} 건</span>
                </div>
                {/* 향후 추가될 다른 상세 정보 영역 */}
            </div>

            {/* 프로필 수정 버튼 */}
            <Link to="/settings/edit" className="edit-button-link">
                프로필 정보 수정하기
            </Link>
            
            <div className="nav-padding-space"></div>
        </div>
    );
}

export default Profile;