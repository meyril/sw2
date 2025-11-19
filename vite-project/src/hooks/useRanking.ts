// src/hooks/useRanking.ts (또는 .tsx)

import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext'; 

// 🚨 랭킹 정보 타입 정의
export interface RankingInfo {
    id: string; // user._id
    username: string;
    totalPoints: number;
    rank: number;
}

// 🚨 훅 반환 타입 정의
export interface RankingHookResult {
    ranking: RankingInfo[];
    myRankInfo: RankingInfo | null;
    loading: boolean;
    error: string | null;
}

// 🚨 훅에 반환 타입 (RankingHookResult)과 상태에 타입 적용
const useRanking = (): RankingHookResult => {
    const { user } = useAuth(); 

    // 🚨 상태에 타입 적용
    const [ranking, setRanking] = useState<RankingInfo[]>([]);
    const [myRankInfo, setMyRankInfo] = useState<RankingInfo | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchRanking = async () => {
            setLoading(true);
            setError(null);
            try {
                const response = await fetch('http://localhost:8080/api/auth/ranking');

                if (!response.ok) {
                    throw new Error('랭킹 서버 응답 실패');
                }

                const data: RankingInfo[] = await response.json(); // 🚨 데이터에도 타입 지정
                setRanking(data);

                // 현재 사용자 랭킹 정보 찾기 및 저장
                if (user) {
                    // rankItem.id (string) === user.id (string)으로 타입이 일치하면 문제가 없습니다.
                    const myInfo = data.find(rankItem => rankItem.id === user.id) || null;
                    setMyRankInfo(myInfo);
                } else {
                    setMyRankInfo(null);
                }

            } catch (err) {
                // err는 'unknown' 타입이므로 .message에 접근하려면 타입 가드 또는 단언 필요
                if (err instanceof Error) { 
                     setError(err.message);
                } else {
                     setError("알 수 없는 오류 발생");
                }
                console.error("랭킹 데이터 로드 오류:", err);
            } finally {
                setLoading(false);
            }
        };

        fetchRanking();
    }, [user]); 

    return { ranking, myRankInfo, loading, error };
};

export default useRanking;