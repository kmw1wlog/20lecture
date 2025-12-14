# 프로젝트 상태 - 소액 강의 플랫폼 리모델링

## 프로젝트 개요
10~20대를 타겟으로 한 소액 강의 플랫폼 리모델링 완료
- 핵심 메시지: "20살 되기 전 억만장자가 되세요"
- 가격: 100원대 강의 (토큰 1개 = 100원)

## 완료된 작업 (전체 완료, 리뷰 후 완료 처리 필요)

### 1. 데이터 모델 확장 (shared/schema.ts) ✓
- 카테고리: 주식단타, 코인, 스타트업, 부업, 쇼츠, 쿠팡, 재테크, 코딩
- 새 테이블: posts, postComments, teams, teamMembers, teamApplications, userProfiles, likes

### 2. 랜딩 페이지 (client/src/pages/Landing.tsx) ✓
- 오렌지/옐로우 그라데이션 테마
- "20살 되기 전에 억만장자가 되세요" 핵심 메시지

### 3. 강의 마켓플레이스 (client/src/pages/Home.tsx) ✓
- 100원대 소액 강조 헤더
- 카테고리 필터 (오렌지 그라데이션 스타일)

### 4. CourseCard (client/src/components/CourseCard.tsx) ✓
- 가격을 원으로 표시 (토큰 * 100)
- 배지 겹침 문제 수정 (featured && !showSuitability 조건)

### 5. 커뮤니티 페이지 (client/src/pages/Community.tsx) ✓

### 6. 팀 모집 페이지 (client/src/pages/Teams.tsx) ✓

### 7. 사용자 프로필 페이지 (client/src/pages/Profile.tsx) ✓
- 링크드인 스타일 + 레벨 시스템 (1~10레벨)
- data-testid 추가 완료

### 8. 라우팅 (client/src/App.tsx) ✓
- /community, /teams, /profile 추가됨

## 다음 컨텍스트에서 할 일
1. 워크플로우 재시작 및 확인
2. 태스크를 completed로 변경
3. 사용자에게 결과 보고

## 기술 스택
- Frontend: React + Vite + TailwindCSS + shadcn/ui + framer-motion
- Backend: Express.js
- Database: PostgreSQL with Drizzle ORM
