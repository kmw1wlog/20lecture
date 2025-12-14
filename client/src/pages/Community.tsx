import { useState } from "react";
import { MessageSquare, TrendingUp, Star, Plus, Heart, Eye, User, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const mockPosts = [
  {
    id: "1",
    type: "brag",
    title: "첫 주식 수익 100만원 달성!",
    content: "3개월 전부터 여기서 단타 강의 듣고 연습했는데 드디어 월 100만원 수익 달성했습니다. 처음에는 10만원도 무서웠는데...",
    authorName: "단타초보탈출",
    authorAvatar: null,
    category: "주식단타",
    likes: 234,
    views: 1823,
    commentCount: 45,
    createdAt: "2시간 전",
  },
  {
    id: "2",
    type: "blog",
    title: "스타트업 창업 1년차, 솔직한 후기",
    content: "대학 휴학하고 스타트업 시작한 지 1년. 매출 0원에서 월 500만원까지. 삽질한 이야기와 배운 것들 공유합니다.",
    authorName: "19세창업가",
    authorAvatar: null,
    category: "스타트업창업",
    likes: 567,
    views: 4521,
    commentCount: 89,
    createdAt: "5시간 전",
  },
  {
    id: "3",
    type: "insight",
    title: "쇼츠 알고리즘 분석 결과 공유",
    content: "100개 쇼츠 올려보고 분석한 결과입니다. 조회수 터지는 패턴이 확실히 있더라고요. 데이터로 증명합니다.",
    authorName: "데이터덕후",
    authorAvatar: null,
    category: "쇼츠/유튜브",
    likes: 892,
    views: 6234,
    commentCount: 156,
    createdAt: "1일 전",
  },
  {
    id: "4",
    type: "question",
    title: "코인 처음 시작하는데 뭐부터 해야하나요?",
    content: "주식은 좀 해봤는데 코인은 완전 처음입니다. 어떤 강의부터 들어야 할지 추천 부탁드려요.",
    authorName: "코린이",
    authorAvatar: null,
    category: "코인/가상화폐",
    likes: 45,
    views: 234,
    commentCount: 23,
    createdAt: "3시간 전",
  },
];

const postTypes = [
  { id: "all", label: "전체", icon: MessageSquare },
  { id: "brag", label: "자랑", icon: Star },
  { id: "blog", label: "블로그", icon: TrendingUp },
  { id: "insight", label: "인사이트", icon: TrendingUp },
  { id: "question", label: "질문", icon: MessageSquare },
];

function PostCard({ post }: { post: typeof mockPosts[0] }) {
  const typeColors: Record<string, string> = {
    brag: "bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 border-yellow-500/30",
    blog: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/30",
    insight: "bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/30",
    question: "bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/30",
  };

  const typeLabels: Record<string, string> = {
    brag: "자랑",
    blog: "블로그",
    insight: "인사이트",
    question: "질문",
  };

  return (
    <Card className="hover:border-orange-500/30 transition-colors cursor-pointer hover-elevate" data-testid={`post-card-${post.id}`}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <Avatar className="w-10 h-10">
              <AvatarImage src={post.authorAvatar || undefined} />
              <AvatarFallback>
                <User className="w-5 h-5" />
              </AvatarFallback>
            </Avatar>
            <div>
              <div className="font-medium text-sm">{post.authorName}</div>
              <div className="text-xs text-muted-foreground">{post.createdAt}</div>
            </div>
          </div>
          <div className="flex gap-2">
            <Badge variant="secondary" className={typeColors[post.type]}>
              {typeLabels[post.type]}
            </Badge>
            <Badge variant="secondary">{post.category}</Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <h3 className="font-semibold text-lg leading-tight">{post.title}</h3>
        <p className="text-sm text-muted-foreground line-clamp-2">{post.content}</p>
        <div className="flex items-center gap-4 pt-2 text-sm text-muted-foreground">
          <div className="flex items-center gap-1">
            <Heart className="w-4 h-4" />
            {post.likes}
          </div>
          <div className="flex items-center gap-1">
            <Eye className="w-4 h-4" />
            {post.views}
          </div>
          <div className="flex items-center gap-1">
            <MessageSquare className="w-4 h-4" />
            {post.commentCount}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function Community() {
  const [activeTab, setActiveTab] = useState("all");

  const filteredPosts = activeTab === "all" 
    ? mockPosts 
    : mockPosts.filter(p => p.type === activeTab);

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-heading text-3xl font-bold">커뮤니티</h1>
            <p className="text-muted-foreground mt-1">성과를 자랑하고, 인사이트를 나누세요</p>
          </div>
          <Button className="gap-2 bg-gradient-to-r from-orange-500 to-yellow-500 hover:from-orange-600 hover:to-yellow-600 text-white border-0" data-testid="button-write-post">
            <Plus className="w-4 h-4" />
            글쓰기
          </Button>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="w-full justify-start">
            {postTypes.map((type) => (
              <TabsTrigger key={type.id} value={type.id} className="gap-2" data-testid={`tab-${type.id}`}>
                <type.icon className="w-4 h-4" />
                {type.label}
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value={activeTab} className="mt-6">
            <div className="space-y-4">
              {filteredPosts.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          </TabsContent>
        </Tabs>

        {filteredPosts.length === 0 && (
          <Card className="p-12 text-center">
            <MessageSquare className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="font-semibold text-lg mb-2">아직 게시글이 없어요</h3>
            <p className="text-muted-foreground mb-4">첫 번째 게시글을 작성해보세요!</p>
            <Button className="gap-2 bg-gradient-to-r from-orange-500 to-yellow-500 hover:from-orange-600 hover:to-yellow-600 text-white border-0">
              <Plus className="w-4 h-4" />
              글쓰기
            </Button>
          </Card>
        )}
      </div>
    </div>
  );
}
