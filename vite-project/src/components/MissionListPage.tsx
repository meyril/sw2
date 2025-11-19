// src/components/MissionListPage.jsx

import { useNavigate } from 'react-router-dom'; // 💡 useNavigate 임포트

function MissionListPage() {
    const navigate = useNavigate();

    // 뒤로 가기 핸들러
    const handleBack = () => {
        navigate(-1); // 이전 경로로 돌아갑니다.
    };

    return (
        <div className="page-container">
            {/* 💡 뒤로 가기 버튼 구현 */}
            <button 
                onClick={handleBack}
                style={{ 
                    background: 'none', 
                    border: 'none', 
                    fontSize: '18px', 
                    cursor: 'pointer', 
                    padding: '10px 0',
                    fontWeight: 'bold',
                    color: '#333'
                }}
            >
                {'<'} 뒤로가기
            </button>
            
            <h2>전체 미션 목록</h2>
            <p>여기에 모든 미션이 블럭 형태로 나열됩니다.</p>
            {/* 실제 미션 목록 렌더링 로직 */}
        </div>
    );
}
export default MissionListPage;