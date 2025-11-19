// src/components/Shop.tsx

import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext'; // 사용자 포인트 정보를 가져오기 위해 필요
import '../css/Shop.css'; // 별도 CSS 파일이 있다고 가정합니다.

// 🚨 상품 타입 정의
interface ShopItem {
    id: number;
    name: string;
    points: number;
    image: string; // 이미지 경로 또는 아이콘 이름
    stock: number;
}

// 💡 임시 상품 목록 데이터
const shopItems: ShopItem[] = [
    { id: 101, name: "친환경 대나무 칫솔 세트", points: 500, image: "🌱", stock: 15 },
    { id: 102, name: "제로 웨이스트 비누", points: 300, image: "🧼", stock: 20 },
    { id: 103, name: "커피 전문점 상품권 (5,000원)", points: 1000, image: "☕", stock: 10 },
    { id: 104, name: "친환경 면 가방", points: 800, image: "🎒", stock: 8 },
];

function Shop() {
    // 💡 useAuth 훅을 통해 현재 사용자 포인트 가져오기
    const { user } = useAuth();
    const currentPoints = user?.totalPoints || 0;
    
    // 💡 교환 상태 메시지 관리
    const [message, setMessage] = useState('');

    // 💡 상품 교환 처리 로직 (프론트엔드 임시 구현)
    const handleExchange = (item: ShopItem) => {
        if (currentPoints >= item.points) {
            // 🚨 실제 구현: 여기에 백엔드 API (POST /api/shop/exchange) 호출 로직이 들어갑니다.
            
            // 프론트엔드 알림 메시지
            setMessage(`✅ ${item.name} 교환 요청이 완료되었습니다! (잔여 포인트: ${currentPoints - item.points} P)`);
            
            // 💡 실제 구현에서는 백엔드 응답을 받은 후, AuthContext를 통해 포인트 상태를 업데이트해야 합니다.
            
        } else {
            setMessage(`❌ 포인트가 부족합니다. (필요 포인트: ${item.points} P)`);
        }
        
        // 메시지 3초 후 초기화
        setTimeout(() => setMessage(''), 3000);
    };

    return (
        <div className="page-container shop-container">
            <h2 className="header">포인트 상점 🛒</h2>
            
            {/* 1. 사용자 포인트 잔액 */}
            <div className="point-balance-card">
                <h3>나의 잔여 포인트</h3>
                <p className="current-points">{currentPoints.toLocaleString()} P</p>
            </div>
            
            {/* 2. 교환 메시지 */}
            {message && (
                <div className={`exchange-message ${message.startsWith('❌') ? 'error' : 'success'}`}>
                    {message}
                </div>
            )}

            {/* 3. 상품 목록 */}
            <section className="item-list-section">
                <h3 className="section-title">친환경 물품 및 상품권</h3>
                <div className="shop-item-list">
                    {shopItems.map((item) => (
                        <ShopItemCard 
                            key={item.id}
                            item={item}
                            currentPoints={currentPoints}
                            onExchange={handleExchange}
                        />
                    ))}
                </div>
            </section>
            
            <div className="nav-padding-space"></div>
        </div>
    );
}

// 🛍️ 개별 상품 카드 컴포넌트
interface ShopItemCardProps {
    item: ShopItem;
    currentPoints: number;
    onExchange: (item: ShopItem) => void;
}

const ShopItemCard: React.FC<ShopItemCardProps> = ({ item, currentPoints, onExchange }) => {
    const canAfford = currentPoints >= item.points;
    const isOutOfStock = item.stock <= 0;
    const isDisabled = !canAfford || isOutOfStock;

    return (
        <div className={`shop-item-card ${isOutOfStock ? 'out-of-stock' : ''}`}>
            <div className="item-icon">{item.image}</div>
            <div className="item-details">
                <p className="item-name">{item.name}</p>
                <p className="item-cost">
                    {item.points.toLocaleString()} P
                </p>
                <p className="item-stock">재고: {item.stock > 0 ? `${item.stock}개` : '품절'}</p>
            </div>
            <button
                className="exchange-button"
                onClick={() => onExchange(item)}
                disabled={isDisabled}
            >
                {isOutOfStock ? '품절' : (canAfford ? '교환하기' : '포인트 부족')}
            </button>
        </div>
    );
};

export default Shop;