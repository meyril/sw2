// src/components/Ranking.tsx

import { FaTrophy, FaUserCircle, FaMapMarkerAlt } from 'react-icons/fa';
import { useState } from 'react';
import useRanking from '../hooks/useRanking';
import '../css/Ranking.css'; 
import { useAuth } from '../context/AuthContext';

// 🚨 하드코딩된 지역 랭킹 데이터 (나를 제외한 다른 사용자)
interface LocalRankItem {
    id: number | string;
    username: string;
    totalPoints: number;
    location: string;
}

const BASE_LOCAL_RANKING: LocalRankItem[] = [
    // 부산 동구에 하드코딩된 2명
    { id: 'local-1', username: "동구지킴이1호", totalPoints: 200, location: "부산 동구" },
    { id: 'local-2', username: "친환경부산인", totalPoints: 180, location: "부산 동구" },
    // 기타 지역 사용자
    { id: 'local-3', username: "부산진구스타", totalPoints: 150, location: "부산진구" },
    { id: 'local-4', username: "영도푸른하늘", totalPoints: 80, location: "부산진구" },
];

// 현재 사용자의 지역 정보를 하드코딩했다고 가정
const CURRENT_USER_LOCATION = "부산 동구";

function Ranking() {
    const { user } = useAuth();
    const { ranking, myRankInfo, loading, error } = useRanking();
    
    // 💡 지역 필터링을 위한 상태
    const [selectedLocal, setSelectedLocal] = useState<string>(CURRENT_USER_LOCATION);

    // 로딩 및 오류 처리 (생략 없이 유지)
    if (loading) {
        return (
            <div className="page-container ranking-page-container">
                <h2 className="header">포인트 랭킹 🏆</h2>
                <p className="loading-text">랭킹 데이터를 불러오는 중...</p>
            </div>
        );
    }
    if (error) {
        return (
            <div className="page-container ranking-page-container">
                <h2 className="header">포인트 랭킹 🏆</h2>
                <p className="error-text">오류 발생: {error}</p>
            </div>
        );
    }

    const myRank = myRankInfo; 

    // ----------------------------------------------------
    // 🚨 지역 랭킹 목록 생성 및 내 정보 삽입 로직
    // ----------------------------------------------------
    let combinedLocalRanking = [...BASE_LOCAL_RANKING];
    
    // 💡 로그인 상태이고, 나의 지역 랭킹 정보가 아직 목록에 없으면 추가
    if (user && user.totalPoints !== undefined) {
        // 내 정보를 LocalRankItem 형태로 생성 (순위는 나중에 계산)
        const myLocalInfo = {
            id: user.id, // 실제 사용자 ID 사용
            username: user.username || '나의 활동',
            totalPoints: user.totalPoints, // useAuth에서 가져온 실제 포인트 사용
            location: CURRENT_USER_LOCATION,
        };
        
        // BASE_LOCAL_RANKING에 이미 내가 포함되어 있지 않다면 추가
        const isUserAlreadyInBase = BASE_LOCAL_RANKING.some(item => item.id === user.id);
        if (!isUserAlreadyInBase) {
            combinedLocalRanking.push(myLocalInfo as LocalRankItem);
        }
    }
    
    // 💡 1. 현재 선택된 지역에 따라 데이터 필터링
    const filteredLocalRanking = combinedLocalRanking.filter(item => item.location === selectedLocal);

    // 💡 2. 포인트 기준으로 내림차순 정렬
    filteredLocalRanking.sort((a, b) => b.totalPoints - a.totalPoints);
    
    // 💡 3. 정렬된 목록에 순위(rank)를 계산하여 추가
    let currentRank = 1;
    let prevPoints = -1;
    const rankedLocalRanking = filteredLocalRanking.map((item, index) => {
        // 동점자 처리
        if (item.totalPoints !== prevPoints) {
            currentRank = index + 1;
        }
        prevPoints = item.totalPoints;

        return {
            ...item,
            rank: currentRank,
        };
    });
    
    // 💡 지역 선택 옵션 (중복 제거)
    const localOptions = Array.from(new Set(combinedLocalRanking.map(item => item.location)));
    if (!localOptions.includes(CURRENT_USER_LOCATION)) {
        localOptions.unshift(CURRENT_USER_LOCATION); // 현재 지역을 기본으로 포함
    }


    // 💡 랭킹 목록 아이템 렌더링 컴포넌트 (중복 방지)
    const RankItem = ({ rankItem, isLocal }: { rankItem: any, isLocal?: boolean }) => {
        // user가 있고, 랭킹 아이템의 ID가 user의 ID와 일치할 경우 나 자신임을 표시
        const isMe = user && rankItem.id === user.id;
        
        return (
            <div 
                key={rankItem.id} 
                className={`ranking-item ${isMe ? 'is-me' : ''} ${isLocal ? 'local-rank-item' : ''}`}
            >
                <span className="rank-num">
                    {rankItem.rank}
                    {rankItem.rank <= 3 && (
                        <FaTrophy 
                            size={12} 
                            className={`trophy-icon rank-${rankItem.rank}`}
                        />
                    )}
                </span>
                <span className="rank-name">{rankItem.username}</span>
                <span className="rank-points">{rankItem.totalPoints} P</span>
            </div>
        );
    };

    return (
        <div className="page-container ranking-page-container">
            <h2 className="header">포인트 랭킹 🏆</h2>
            
            {/* 현재 사용자 정보 표시 (전체 랭킹) */}
            {myRank ? (
                <div className="ranking-card my-ranking-card">
                    <FaUserCircle size={28} className="user-icon" />
                    <p className="my-rank-text">나의 전체 랭킹: **#{myRank.rank}** ({myRank.totalPoints} P)</p>
                </div>
            ) : user ? (
                <div className="ranking-card my-ranking-card">
                    <p className="my-rank-text">나의 랭킹 정보를 찾는 중...</p>
                </div>
            ) : (
                <div className="ranking-card my-ranking-card">
                    <p className="my-rank-text">나의 랭킹을 보려면 로그인하세요.</p>
                </div>
            )}

            {/* --- 1. 전체 포인트 랭킹 (이달의 포인트 랭킹) --- */}
            <h3 className="ranking-section-title">✨ 이달의 전체 포인트 랭킹</h3>
            <div className="ranking-list">
                {ranking.map((rankItem) => (
                    <RankItem key={rankItem.id} rankItem={rankItem} />
                ))}
            </div>
            
            {/* <hr className="ranking-divider" /> */}

            {/* --- 2. 지역별 랭킹 --- */}
            <h3 className="ranking-section-title local-ranking-title">
                <FaMapMarkerAlt size={18} /> 지역별 랭킹(예시) ({selectedLocal})
            </h3>
            
            {/* 지역 선택 드롭다운 */}
            <div className="local-filter-control">
                <select 
                    value={selectedLocal}
                    onChange={(e) => setSelectedLocal(e.target.value)}
                    className="local-select-dropdown"
                >
                    {localOptions.map(loc => (
                        <option key={loc} value={loc}>{loc}</option>
                    ))}
                </select>
            </div>
            
            {/* 지역 랭킹 목록 */}
            <div className="ranking-list local-ranking-list">
                {rankedLocalRanking.length > 0 ? (
                    rankedLocalRanking.map((rankItem) => (
                        <RankItem 
                            key={`local-${rankItem.id}`} 
                            rankItem={rankItem} 
                            isLocal={true}
                        />
                    ))
                ) : (
                    <p className="no-data-text">선택된 지역의 랭킹 정보가 없습니다.</p>
                )}
            </div>
            
            <div className="nav-padding-space"></div>
        </div>
    );
}

export default Ranking;