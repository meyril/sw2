// src/components/Dashboard.jsx

import { useState, useEffect } from 'react';
import { FaLeaf, FaTrophy, FaChartLine, FaThermometerHalf, FaCloud } from 'react-icons/fa';
import { Link, useNavigate } from 'react-router-dom';
import DailyMissionBlock from './DailyMissionBlock';
import '../css/Dashboard.css';
import { useAuth } from '../context/AuthContext';
import useRanking from '../hooks/useRanking';
import { useMissions, type Mission } from '../context/MissionContext';


// 🚨 1. OpenWeatherMap API 설정 (실제 키가 설정되었다고 가정)
// 이 키는 실제 작동하는 키로 가정하고 사용합니다.
const OPENWEATHER_API_KEY = import.meta.env.VITE_OPENWEATHER_API_KEY;
const CITY_NAME = "Busan"; // 부산으로 고정

// 💡 미세먼지 상태는 API 연동 전까지 임시로 유지
const airQuality = '보통';

function Dashboard() {
    const navigate = useNavigate();
    const { isLoggedIn, user } = useAuth();
    
    // 💡 미션 상태와 함수를 Context에서 가져옵니다.
    const { missions, resetMissions } = useMissions();
    const { myRankInfo, loading: rankingLoading } = useRanking();

    // 🚨 2. 날씨 상태 추가
    const [temperature, setTemperature] = useState<number | null>(null);
    const [weatherDesc, setWeatherDesc] = useState<string>('로딩 중');
    const [weatherLoading, setWeatherLoading] = useState<boolean>(true);


    // 🚨 3. OpenWeatherMap API 호출 로직
    useEffect(() => {
        const fetchWeather = async () => {
            // 💡 API Key 유효성 검사를 단순화 (실제 배포 시에는 환경 변수 사용을 권장)
            if (!OPENWEATHER_API_KEY) {
                console.error("OpenWeatherMap API Key가 설정되지 않았습니다.");
                setWeatherDesc('API Key 오류');
                setWeatherLoading(false);
                return;
            }
            
            try {
                const response = await fetch(
                    `https://api.openweathermap.org/data/2.5/weather?q=${CITY_NAME}&appid=${OPENWEATHER_API_KEY}&units=metric`
                );
                
                if (!response.ok) {
                    // API 응답 코드가 200이 아닌 경우 (예: 401 Unauthorized, 404 Not Found)
                    console.error(`날씨 API 호출 실패: ${response.statusText} (${response.status})`);
                    throw new Error('API 호출 실패');
                }
                
                const data = await response.json();
                
                if (data.main && data.weather) {
                    // 기온을 소수점 첫째 자리에서 반올림
                    setTemperature(Math.round(data.main.temp)); 
                    setWeatherDesc(data.weather[0].description);
                }
            } catch (error) {
                console.error("날씨 정보 로드 실패:", error);
                setWeatherDesc('정보 없음');
            } finally {
                setWeatherLoading(false);
            }
        };

        fetchWeather();
    }, []); // 컴포넌트 마운트 시 한 번만 실행

    
    const handleResetMissions = resetMissions;

    const handleMissionClick = (missionId: number) => { 
        navigate(`/missions/${missionId}`);
    };

    const currentUsername = user?.username || '환경 지킴이';
    const currentPoints = user?.totalPoints || 0;
    const currentRanking = myRankInfo?.rank || 9999;

    // 🚨 4. 환경 요약 섹션의 렌더링 함수
    const renderWeatherInfo = () => {
        if (weatherLoading) {
            return <p>날씨 정보 로딩 중...</p>;
        }
        if (temperature !== null) {
            return (
                <div className="weather-stats">
                    <div className="stat-item">
                        <FaThermometerHalf size={24} color="#FF9800" />
                        <p className="stat-value">{temperature}°C</p>
                        <p className="stat-label">현재 기온</p>
                    </div>
                    <div className="stat-divider" />
                    <div className="stat-item">
                        <FaCloud size={24} color="#607D8B" />
                        {/* 💡 날씨 설명이 길 경우 capitalize하고 축약할 수 있습니다. */}
                        <p className="stat-value">{weatherDesc.charAt(0).toUpperCase() + weatherDesc.slice(1)}</p>
                        <p className="stat-label">현재 날씨</p>
                    </div>
                </div>
            );
        }
        return <p>날씨 정보를 불러오지 못했습니다. (연결예정) ({weatherDesc})</p>;
    };

    return (
        <div className="page-container dashboard-container">
            {isLoggedIn ? (
                <>
                    {/* 1. 사용자 요약 및 포인트/랭킹 */}
                    <section className="user-summary">
                        <h2 className="welcome-text">안녕하세요, {currentUsername}님!</h2>
                        <div className="points-card">
                            <div className="point-item">
                                <FaLeaf size={24} color="#4CAF50" />
                                <p className="point-value">{currentPoints} P</p>
                                <p className="point-label">총 포인트</p>
                            </div>
                            <div className="point-divider" />
                            <div className="point-item">
                                <FaTrophy size={24} color="#FFD700" />
                                <p className="point-value">
                                    {rankingLoading ? '...' : `# ${currentRanking === 9999 ? '-' : currentRanking}`}
                                </p>
                                <p className="point-label">현재 랭킹</p>
                            </div>
                        </div>
                    </section>
                    
                    {/* 2. 미션 수행하기 섹션 (기존 유지) */}
                    <section className="mission-section section-card"> 
                        <div className="section-header">
                            <h3 className="section-title">미션 수행하기</h3>
                            <div className="header-buttons">
                                <button
                                    onClick={handleResetMissions}
                                    className="reset-button"
                                >
                                    리셋(임시)
                                </button>
                                <Link 
                                    to="/missions"
                                    className="view-all-button"
                                >
                                    전체보기 &gt;
                                </Link>
                            </div>
                        </div>
                        
                        <div className="daily-mission-list">
                            {missions.map((mission: Mission) => (
                                <DailyMissionBlock
                                    key={mission.id}
                                    mission={mission}
                                    onClick={() => handleMissionClick(mission.id)}
                                />
                            ))}
                        </div>
                    </section>

                    {/* 🚨 3. 환경 상태 요약 (날씨 정보 포함) */}
                    <section className="section-card environment-summary-card">
                        <h3 className="section-title">실시간 환경 요약 ({CITY_NAME})</h3>
                        
                        {/* 🌡️ 날씨 정보 렌더링 */}
                        {renderWeatherInfo()}

                        {/* 💨 미세먼지 정보 (하드코딩 유지) */}
                        <div className="air-quality-box">
                            <FaChartLine size={20} className={`status-icon ${airQuality === '보통' ? 'status-amber' : 'status-green'}`} />
                            <p>미세먼지 상태: <strong>{airQuality}</strong></p>
                        </div>
                        <button className="mission-button info-button">자세히 보기</button>
                    </section>
                </>
            ) : (
                <div className="login-prompt">
                    <h3>서비스를 이용하려면 로그인이 필요합니다.</h3>
                    <p>포인트 적립, 랭킹 참여 등 모든 기능을 사용해 보세요.</p>
                    <Link to="/login" className="login-button">로그인/회원가입</Link>
                </div>
            )}

            <div className="nav-padding-space"></div>
        </div>
    );
}

export default Dashboard;