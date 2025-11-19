import { Link } from 'react-router-dom';
import { FaLeaf } from 'react-icons/fa';
import '../css/LandingPage.css';

function LandingPage() {
  return (
    // 💡 중앙 정렬을 위한 스타일 적용
    <div className="page-container landing-center-container"> 
      
      <div className="landing-header">
        <FaLeaf size={70} className="landing-logo" />
        {/* 💡 앱 이름 강조 */}
        <h1 className="app-title">에코 챌린지</h1>
        <p className="welcome-message">지구를 위한 작은 실천, 지금 바로 시작하세요!</p>
      </div>

      <div className="auth-buttons-group">
        {/* 로그인 페이지로 이동 */}
        <Link to="/login" className="landing-button primary-button">
          로그인
        </Link>
        {/* 회원가입 페이지로 이동 */}
        <Link to="/register" className="landing-button secondary-button">
          회원가입
        </Link>
      </div>
      
      {/* 고정된 Nav Bar가 없으므로 여백은 필요 없지만, 레이아웃 일관성을 위해 유지할 수 있습니다. */}
    </div>
  );
}

export default LandingPage;