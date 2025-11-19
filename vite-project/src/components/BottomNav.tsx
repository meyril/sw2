import { Link, useLocation } from 'react-router-dom';
import { FaHome, FaMapMarkerAlt, FaUsers, FaCog, FaShoppingBasket } from 'react-icons/fa';

function BottomNav() {
  const location = useLocation();
  // 실제 앱에서는 각 아이템 클릭 시 라우팅(React Router)이 이루어져야 합니다.
  const navItems = [
    { path: '/', label: '홈', Icon: FaHome },
    { path: '/map', label: '지도', Icon: FaMapMarkerAlt },
    { path: '/shop', label: '상점', Icon: FaShoppingBasket},
    { path: '/ranking', label: '랭킹', Icon: FaUsers },
    { path: '/settings', label: '설정', Icon: FaCog }
  ];
  
  return (
    <nav style={navStyles.navContainer}>
      {navItems.map(item => (
        <NavItem 
          key={item.path}
          item={item} 
          // 💡 현재 주소(pathname)가 아이템의 경로와 같으면 active=true
          active={location.pathname === item.path} 
        />
      ))}
    </nav>
  );
}

const NavItem = ({ item, active }) => (
    // 💡 <Link> 컴포넌트를 사용해 페이지 이동
    <Link to={item.path} style={navStyles.linkStyle}>
        <div style={{ ...navStyles.navItem, color: active ? '#388E3C' : '#999' }}>
            <item.Icon size={24} />
            <span style={navStyles.navLabel}>{item.label}</span>
        </div>
    </Link>
);

const navStyles = {
    navContainer: {
        position: 'fixed', // 💡 하단 고정
        bottom: 0,
        left: 0,
        right: 0,
        maxWidth: '420px', // 💡 App 컨테이너 너비와 일치
        margin: '0 auto',
        height: '60px', // 고정 높이
        display: 'flex',
        justifyContent: 'space-around',
        alignItems: 'center',
        backgroundColor: 'white',
        borderTop: '1px solid #ddd',
        boxShadow: '0 -2px 5px rgba(0, 0, 0, 0.05)',
        zIndex: 1000,
    },
    navItem: {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'pointer',
    },
    navLabel: {
        fontSize: '10px',
        marginTop: '2px',
    },
    linkStyle: {
        textDecoration: 'none', // Link 태그의 기본 밑줄 제거
        color: 'inherit',
    },
    // ... (나머지 스타일)
};

export default BottomNav;