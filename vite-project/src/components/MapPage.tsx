import React, { useEffect, useRef } from 'react';
import { FaFilter } from 'react-icons/fa';
import '../css/MapPage.css'; 

// 🚨 1. 임의로 지정된 사용자 위치 (하드코딩)
const HARDCODED_USER_LOCATION = "부산 동구 중앙대로 206";

// 🚨 2. 임의로 지정된 주변 가게 목록 (하드코딩)
interface LocalShop {
    name: string;
    address: string;
    distance: string;
    description: string;
    lat: number; // 💡 지도 표시를 위해 위도/경도 하드코딩 추가
    lng: number; // 💡 지도 표시를 위해 위도/경도 하드코딩 추가
}

const HARDCODED_SHOPS: LocalShop[] = [
    { 
        name: "친환경스카이웨이전망대", 
        address: "부산 동구 망양로 533-33",
        distance: "6.6km",
        description: "친환경 전망대",
        lat: 35.1264, // 예시 위도
        lng: 129.0620  // 예시 경도
    },
    { 
        name: "제로메이커스", 
        address: "부산 영도구 봉래나루로 33 부산관광기업지원센터 306-13호",
        distance: "7.4km",
        description: "다회용기 대여 서비스",
        lat: 35.0970, // 예시 위도
        lng: 129.0435  // 예시 경도
    },
    { 
        name: "제비스코 초량작매소", 
        address: "부산 동구 중앙대로231번길 3",
        distance: "7.3km",
        description: "친환경의 품질이 뛰어난 페인트 대리점",
        lat: 35.1165, // 예시 위도
        lng: 129.0425  // 예시 경도
    },
];

// 💡 하드코딩된 사용자 위치의 좌표 (부산 동구 중앙대로 206 근처)
const USER_COORDINATES = { lat: 35.1270, lng: 129.0430 }; 

function MapPage() {
    // 🚨 지도가 렌더링될 DOM 요소를 참조합니다.
    const mapRef = useRef<HTMLDivElement>(null); 

    useEffect(() => {
        // 💡 Google Maps API가 전역에 로드되었는지 확인
        if (mapRef.current && window.google) {
            
            // 1. 지도 초기화 (사용자 위치를 중심으로)
            const map = new window.google.maps.Map(mapRef.current, {
                center: USER_COORDINATES,
                zoom: 12, // 적절한 줌 레벨
            });

            // 2. 사용자 위치 마커 표시
            new window.google.maps.Marker({
                position: USER_COORDINATES,
                map: map,
                title: "나의 위치",
                icon: { // 사용자 마커를 다르게 표시
                    url: 'http://maps.google.com/mapfiles/ms/icons/blue-dot.png'
                }
            });

            // 3. 주변 가게 마커 표시
            HARDCODED_SHOPS.forEach(shop => {
                const shopCoordinates = { lat: shop.lat, lng: shop.lng };

                const marker = new window.google.maps.Marker({
                    position: shopCoordinates,
                    map: map,
                    title: shop.name,
                    icon: {
                        url: 'http://maps.google.com/mapfiles/ms/icons/green-dot.png'
                    }
                });

                // 마커 클릭 시 정보창(InfoWindow) 표시
                const infoWindow = new window.google.maps.InfoWindow({
                    content: `<div><strong>${shop.name}</strong><br/>${shop.description}</div>`
                });

                marker.addListener('click', () => {
                    infoWindow.open(map, marker);
                });
            });
        }
        
    }, []);

    return (
        <div className="page-container map-page-container">
            <h2 className="header">친환경 가게 지도 📍</h2>
            
            {/* 1. 지도 검색/필터 영역 */}
            <div className="map-controls">
                <input 
                    type="text" 
                    placeholder="가게 검색 또는 위치 입력" 
                    className="search-input"
                    defaultValue={HARDCODED_USER_LOCATION}
                />
                <button className="filter-button">
                    <FaFilter size={18} /> 필터
                </button>
            </div>

            {/* 🚨 2. 지도가 표시될 영역: ref를 사용하여 지도 API에 전달 */}
            <div 
                ref={mapRef} 
                className="map-display actual-map-render-area" 
                style={{ height: '300px', marginBottom: '20px' }} // CSS 높이 조정
            >
                {/* 지도 초기화 전 로딩 상태를 표시할 수 있습니다. */}
                <p>Google Maps 로딩 중...</p>
            </div>

            {/* 3. 가게 목록 */}
            <div className="store-list">
                <h3 style={{ marginTop: '10px', marginBottom: '10px', borderBottom: '1px solid #ddd' }}>
                    주변 추천 가게 목록 ({HARDCODED_SHOPS.length}곳)
                </h3>
                {HARDCODED_SHOPS.map((item, index) => (
                    <div key={index} className="store-item">
                        <p className="store-name">🌿 {item.name}</p>
                        <span className="store-distance">{item.distance}</span>
                        <p className="store-address">{item.address}</p>
                        <p className="store-description">{item.description}</p>
                    </div>
                ))}
            </div>
            
            <div className="nav-padding-space"></div>
        </div>
    );
}

// 🚨 TypeScript 환경에서 window 객체에 google 속성을 추가하기 위한 전역 선언
declare global {
    interface Window {
        google: any;
    }
}

export default MapPage;