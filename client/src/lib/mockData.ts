import type { Course, Video, User, TokenTransaction, Purchase, Subtitle } from "@shared/schema";

export const mockUser: User = {
  id: "user-1",
  username: "learner",
  password: "",
  displayName: "김수강",
  avatarUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=learner",
  tokenBalance: 45,
  isCreator: false,
};

export const mockCreator: User = {
  id: "creator-1",
  username: "teacher",
  password: "",
  displayName: "이강사",
  avatarUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=teacher",
  tokenBalance: 1250,
  isCreator: true,
};

export const mockCourses: Course[] = [
  {
    id: "course-1",
    title: "실전 React 완벽 가이드",
    description: "React의 기초부터 고급 패턴까지, 실무에서 바로 활용할 수 있는 React 개발 노하우를 배워보세요. Hooks, Context, 성능 최적화 등 핵심 개념을 깊이 있게 다룹니다.",
    thumbnailUrl: "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800&h=450&fit=crop",
    creatorId: "creator-1",
    creatorName: "이강사",
    creatorAvatarUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=teacher",
    category: "programming",
    totalVideos: 8,
    minTokenPrice: 2,
    maxTokenPrice: 5,
    featured: true,
  },
  {
    id: "course-2",
    title: "Figma로 배우는 UI/UX 디자인",
    description: "현업 디자이너가 알려주는 Figma 활용법과 UI/UX 디자인 원칙. 실제 프로젝트를 통해 배우는 실무 디자인 워크플로우.",
    thumbnailUrl: "https://images.unsplash.com/photo-1561070791-2526d30994b5?w=800&h=450&fit=crop",
    creatorId: "creator-2",
    creatorName: "박디자인",
    creatorAvatarUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=designer",
    category: "design",
    totalVideos: 6,
    minTokenPrice: 2,
    maxTokenPrice: 4,
    featured: true,
  },
  {
    id: "course-3",
    title: "Python 데이터 분석 입문",
    description: "파이썬과 판다스를 활용한 데이터 분석의 기초를 배웁니다. 실제 데이터셋을 활용한 프로젝트 실습 포함.",
    thumbnailUrl: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=800&h=450&fit=crop",
    creatorId: "creator-3",
    creatorName: "최분석",
    creatorAvatarUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=analyst",
    category: "programming",
    totalVideos: 10,
    minTokenPrice: 1,
    maxTokenPrice: 3,
    featured: false,
  },
  {
    id: "course-4",
    title: "비즈니스 영어 회화 마스터",
    description: "실제 비즈니스 상황에서 바로 활용할 수 있는 영어 표현들. 미팅, 프레젠테이션, 이메일 작성 등 실무 영어 완벽 정복.",
    thumbnailUrl: "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=800&h=450&fit=crop",
    creatorId: "creator-4",
    creatorName: "John Kim",
    creatorAvatarUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=john",
    category: "language",
    totalVideos: 12,
    minTokenPrice: 1,
    maxTokenPrice: 2,
    featured: false,
  },
  {
    id: "course-5",
    title: "스타트업 창업 A to Z",
    description: "성공적인 스타트업 창업을 위한 모든 것. 아이디어 발굴부터 투자 유치, 팀 빌딩까지 실전 경험을 바탕으로 알려드립니다.",
    thumbnailUrl: "https://images.unsplash.com/photo-1559136555-9303baea8ebd?w=800&h=450&fit=crop",
    creatorId: "creator-5",
    creatorName: "정대표",
    creatorAvatarUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=ceo",
    category: "business",
    totalVideos: 15,
    minTokenPrice: 2,
    maxTokenPrice: 5,
    featured: true,
  },
  {
    id: "course-6",
    title: "어쿠스틱 기타 초급 코스",
    description: "기타를 처음 잡는 분들을 위한 친절한 강의. 기본 코드부터 핑거스타일까지 차근차근 배워봅니다.",
    thumbnailUrl: "https://images.unsplash.com/photo-1510915361894-db8b60106cb1?w=800&h=450&fit=crop",
    creatorId: "creator-6",
    creatorName: "강뮤직",
    creatorAvatarUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=musician",
    category: "music",
    totalVideos: 8,
    minTokenPrice: 1,
    maxTokenPrice: 3,
    featured: false,
  },
];

export const mockVideos: Record<string, Video[]> = {
  "course-1": [
    { id: "v1-1", courseId: "course-1", title: "React 소개 및 환경 설정", description: "React의 기본 개념과 개발 환경 설정 방법을 알아봅니다.", thumbnailUrl: "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=400&h=225&fit=crop", videoUrl: "", duration: 1245, orderIndex: 1, tokenPrice: 2, isPreview: true },
    { id: "v1-2", courseId: "course-1", title: "JSX 문법 완벽 이해", description: "JSX의 규칙과 실용적인 활용법을 배웁니다.", thumbnailUrl: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=400&h=225&fit=crop", videoUrl: "", duration: 1820, orderIndex: 2, tokenPrice: 3, isPreview: false },
    { id: "v1-3", courseId: "course-1", title: "컴포넌트와 Props", description: "재사용 가능한 컴포넌트 설계와 Props 활용법.", thumbnailUrl: "https://images.unsplash.com/photo-1587620962725-abab7fe55159?w=400&h=225&fit=crop", videoUrl: "", duration: 2150, orderIndex: 3, tokenPrice: 3, isPreview: false },
    { id: "v1-4", courseId: "course-1", title: "State와 생명주기", description: "컴포넌트 상태 관리와 생명주기 메서드를 이해합니다.", thumbnailUrl: "https://images.unsplash.com/photo-1516116216624-53e697fedbea?w=400&h=225&fit=crop", videoUrl: "", duration: 2400, orderIndex: 4, tokenPrice: 4, isPreview: false },
    { id: "v1-5", courseId: "course-1", title: "Hooks 기초 - useState, useEffect", description: "가장 많이 사용하는 Hooks를 마스터합니다.", thumbnailUrl: "https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=400&h=225&fit=crop", videoUrl: "", duration: 2680, orderIndex: 5, tokenPrice: 4, isPreview: false },
    { id: "v1-6", courseId: "course-1", title: "Context API 활용", description: "전역 상태 관리를 위한 Context API 사용법.", thumbnailUrl: "https://images.unsplash.com/photo-1555949963-aa79dcee981c?w=400&h=225&fit=crop", videoUrl: "", duration: 1950, orderIndex: 6, tokenPrice: 4, isPreview: false },
    { id: "v1-7", courseId: "course-1", title: "성능 최적화 기법", description: "React 앱의 성능을 향상시키는 다양한 기법들.", thumbnailUrl: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=400&h=225&fit=crop", videoUrl: "", duration: 2200, orderIndex: 7, tokenPrice: 5, isPreview: false },
    { id: "v1-8", courseId: "course-1", title: "실전 프로젝트 제작", description: "배운 내용을 종합하여 실전 프로젝트를 제작합니다.", thumbnailUrl: "https://images.unsplash.com/photo-1522542550221-31fd8575fab8?w=400&h=225&fit=crop", videoUrl: "", duration: 3600, orderIndex: 8, tokenPrice: 5, isPreview: false },
  ],
  "course-2": [
    { id: "v2-1", courseId: "course-2", title: "Figma 인터페이스 둘러보기", description: "Figma의 기본 인터페이스와 도구들을 알아봅니다.", thumbnailUrl: "https://images.unsplash.com/photo-1561070791-2526d30994b5?w=400&h=225&fit=crop", videoUrl: "", duration: 980, orderIndex: 1, tokenPrice: 2, isPreview: true },
    { id: "v2-2", courseId: "course-2", title: "기본 도형과 레이아웃", description: "도형 그리기와 레이아웃 구성의 기초.", thumbnailUrl: "https://images.unsplash.com/photo-1558655146-d09347e92766?w=400&h=225&fit=crop", videoUrl: "", duration: 1520, orderIndex: 2, tokenPrice: 2, isPreview: false },
    { id: "v2-3", courseId: "course-2", title: "컴포넌트와 변형", description: "재사용 가능한 컴포넌트 시스템 구축하기.", thumbnailUrl: "https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?w=400&h=225&fit=crop", videoUrl: "", duration: 1850, orderIndex: 3, tokenPrice: 3, isPreview: false },
    { id: "v2-4", courseId: "course-2", title: "오토 레이아웃 마스터", description: "반응형 디자인을 위한 오토 레이아웃 활용법.", thumbnailUrl: "https://images.unsplash.com/photo-1545235617-9465d2a55698?w=400&h=225&fit=crop", videoUrl: "", duration: 2100, orderIndex: 4, tokenPrice: 3, isPreview: false },
    { id: "v2-5", courseId: "course-2", title: "프로토타이핑 기초", description: "인터랙티브한 프로토타입 제작하기.", thumbnailUrl: "https://images.unsplash.com/photo-1586717791821-3f44a563fa4c?w=400&h=225&fit=crop", videoUrl: "", duration: 1680, orderIndex: 5, tokenPrice: 4, isPreview: false },
    { id: "v2-6", courseId: "course-2", title: "실전 앱 디자인 프로젝트", description: "실제 앱 디자인 프로젝트를 처음부터 끝까지.", thumbnailUrl: "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=400&h=225&fit=crop", videoUrl: "", duration: 3200, orderIndex: 6, tokenPrice: 4, isPreview: false },
  ],
};

export const mockPurchases: Purchase[] = [
  { id: "p1", userId: "user-1", videoId: "v1-1", courseId: "course-1", tokensPaid: 2, purchasedAt: new Date("2024-01-15") },
  { id: "p2", userId: "user-1", videoId: "v1-2", courseId: "course-1", tokensPaid: 3, purchasedAt: new Date("2024-01-16") },
  { id: "p3", userId: "user-1", videoId: "v2-1", courseId: "course-2", tokensPaid: 2, purchasedAt: new Date("2024-01-20") },
];

export const mockTokenTransactions: TokenTransaction[] = [
  { id: "t1", userId: "user-1", amount: 50, type: "purchase", description: "스탠다드 패키지 구매", createdAt: new Date("2024-01-10") },
  { id: "t2", userId: "user-1", amount: -2, type: "spend", description: "React 소개 영상 구매", createdAt: new Date("2024-01-15") },
  { id: "t3", userId: "user-1", amount: -3, type: "spend", description: "JSX 문법 완벽 이해 영상 구매", createdAt: new Date("2024-01-16") },
  { id: "t4", userId: "user-1", amount: -2, type: "spend", description: "Figma 인터페이스 둘러보기 영상 구매", createdAt: new Date("2024-01-20") },
];

export const mockSubtitles: Subtitle[] = [
  { id: "s1", videoId: "v1-1", startTime: 0, endTime: 5000, text: "안녕하세요, React 강의에 오신 것을 환영합니다." },
  { id: "s2", videoId: "v1-1", startTime: 5000, endTime: 10000, text: "이번 강의에서는 React의 기본 개념을 알아보겠습니다." },
  { id: "s3", videoId: "v1-1", startTime: 10000, endTime: 15000, text: "React는 Facebook에서 만든 UI 라이브러리입니다." },
];

export function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export function formatTokenPrice(price: number): string {
  return `${price} 코인`;
}
