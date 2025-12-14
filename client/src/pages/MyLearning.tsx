import { useState, useEffect } from "react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Play, Clock, BookOpen, Filter, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { TokenDisplay } from "@/components/TokenIcon";
import { formatDuration } from "@/lib/mockData";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import type { Course, Video, Purchase, TokenTransaction } from "@shared/schema";

export default function MyLearning() {
  const [activeTab, setActiveTab] = useState("learning");
  const { user, isAuthenticated, isLoading: isAuthLoading } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    if (!isAuthLoading && !isAuthenticated) {
      toast({
        title: "로그인 필요",
        description: "내 강의실은 로그인 후 이용 가능합니다.",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
    }
  }, [isAuthenticated, isAuthLoading, toast]);

  const { data: purchases = [], isLoading: isLoadingPurchases } = useQuery<Purchase[]>({
    queryKey: ["/api/users", user?.id, "purchases"],
    queryFn: async () => {
      const res = await fetch(`/api/users/${user?.id}/purchases`);
      if (!res.ok) throw new Error("Failed to fetch purchases");
      return res.json();
    },
    enabled: !!user?.id,
  });

  const { data: allCourses = [] } = useQuery<Course[]>({
    queryKey: ["/api/courses"],
  });

  const { data: transactions = [], isLoading: isLoadingTransactions } = useQuery<TokenTransaction[]>({
    queryKey: ["/api/users", user?.id, "transactions"],
    queryFn: async () => {
      const res = await fetch(`/api/users/${user?.id}/transactions`);
      if (!res.ok) throw new Error("Failed to fetch transactions");
      return res.json();
    },
    enabled: !!user?.id,
  });

  const purchaseVideoIds = purchases.map(p => p.videoId);
  
  const { data: videosData = [] } = useQuery<Video[]>({
    queryKey: ["/api/videos/batch", purchaseVideoIds],
    queryFn: async () => {
      if (purchaseVideoIds.length === 0) return [];
      const videoPromises = purchaseVideoIds.map(async (videoId) => {
        const res = await fetch(`/api/videos/${videoId}`);
        if (!res.ok) return null;
        return res.json();
      });
      const results = await Promise.all(videoPromises);
      return results.filter((v): v is Video => v !== null);
    },
    enabled: purchases.length > 0,
  });

  const purchasedVideos = purchases.map(purchase => {
    const video = videosData.find(v => v.id === purchase.videoId);
    const course = allCourses.find(c => c.id === purchase.courseId);
    if (!video || !course) return null;
    return { purchase, video, course };
  }).filter((item): item is { purchase: Purchase; video: Video; course: Course } => item !== null);

  const userBalance = user?.tokenBalance ?? 0;

  const coursesWithPurchases = allCourses.filter((course) =>
    purchases.some((p) => p.courseId === course.id)
  ).map((course) => {
    const purchasedVideoIds = purchases
      .filter((p) => p.courseId === course.id)
      .map((p) => p.videoId);
    const progress = course.totalVideos > 0 
      ? Math.round((purchasedVideoIds.length / course.totalVideos) * 100)
      : 0;
    
    return {
      course,
      purchasedCount: purchasedVideoIds.length,
      totalCount: course.totalVideos,
      progress,
    };
  });

  if (isAuthLoading) {
    return (
      <div className="min-h-screen py-8">
        <div className="container mx-auto px-4">
          <Skeleton className="h-10 w-48 mb-8" />
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <Skeleton className="h-64 w-full" />
            <Skeleton className="h-64 w-full" />
            <Skeleton className="h-64 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen py-8">
      <div className="container mx-auto px-4">
        <div className="mb-8">
          <h1 className="font-heading text-2xl sm:text-3xl font-bold mb-2">내 강의실</h1>
          <p className="text-muted-foreground">구매한 영상과 학습 기록을 확인하세요</p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full max-w-md grid-cols-3">
            <TabsTrigger value="learning" data-testid="tab-learning">학습중</TabsTrigger>
            <TabsTrigger value="videos" data-testid="tab-videos">구매 영상</TabsTrigger>
            <TabsTrigger value="history" data-testid="tab-history">코인 내역</TabsTrigger>
          </TabsList>

          <TabsContent value="learning" className="space-y-6">
            {coursesWithPurchases.length === 0 ? (
              <Card className="p-12 text-center">
                <BookOpen className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="font-heading font-semibold text-lg mb-2">아직 구매한 강의가 없어요</h3>
                <p className="text-muted-foreground mb-6">관심 있는 강의를 찾아 영상을 구매해보세요</p>
                <Link href="/">
                  <Button>강의 둘러보기</Button>
                </Link>
              </Card>
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {coursesWithPurchases.map(({ course, purchasedCount, totalCount, progress }) => (
                  <Card key={course.id} className="overflow-hidden hover-elevate" data-testid={`learning-course-${course.id}`}>
                    <div className="relative aspect-video">
                      <img
                        src={course.thumbnailUrl || "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&h=450&fit=crop"}
                        alt={course.title}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                      <div className="absolute bottom-3 left-3 right-3">
                        <Badge variant="secondary" className="bg-white/90 text-foreground">
                          {purchasedCount}/{totalCount}개 구매
                        </Badge>
                      </div>
                    </div>
                    
                    <div className="p-4 space-y-3">
                      <h3 className="font-heading font-semibold line-clamp-2">{course.title}</h3>
                      
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">진행률</span>
                          <span className="font-medium">{progress}%</span>
                        </div>
                        <Progress value={progress} className="h-2" />
                      </div>

                      <div className="flex gap-2">
                        <Link href={`/course/${course.id}`} className="flex-1">
                          <Button variant="outline" className="w-full gap-2">
                            상세보기
                            <ArrowRight className="w-4 h-4" />
                          </Button>
                        </Link>
                        <Button size="icon" data-testid={`button-continue-${course.id}`}>
                          <Play className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="videos" className="space-y-4">
            <div className="flex items-center justify-between mb-4">
              <span className="text-muted-foreground">총 {purchasedVideos.length}개 영상</span>
              <Button variant="outline" size="sm" className="gap-2">
                <Filter className="w-4 h-4" />
                필터
              </Button>
            </div>

            {purchasedVideos.length === 0 ? (
              <Card className="p-12 text-center">
                <Play className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="font-heading font-semibold text-lg mb-2">구매한 영상이 없어요</h3>
                <p className="text-muted-foreground">강의에서 원하는 영상을 골라 구매해보세요</p>
              </Card>
            ) : (
              <div className="space-y-3">
                {purchasedVideos.map(({ purchase, video, course }) => (
                  <Card
                    key={purchase.id}
                    className="flex gap-4 p-4 hover-elevate cursor-pointer"
                    data-testid={`purchased-video-${video.id}`}
                  >
                    <div className="relative flex-shrink-0 w-36 sm:w-44">
                      <div className="aspect-video rounded-md overflow-hidden bg-muted">
                        <img
                          src={video.thumbnailUrl || "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=400&h=225&fit=crop"}
                          alt={video.title}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-100 bg-black/40 transition-opacity">
                          <Play className="w-8 h-8 text-white fill-current" />
                        </div>
                      </div>
                      <Badge variant="secondary" className="absolute bottom-1 right-1 text-xs">
                        {formatDuration(video.duration)}
                      </Badge>
                    </div>

                    <div className="flex-1 min-w-0 py-1">
                      <div className="text-sm text-muted-foreground mb-1">{course.title}</div>
                      <h4 className="font-medium line-clamp-2 mb-2">{video.title}</h4>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          {formatDuration(video.duration)}
                        </div>
                        <span>
                          {new Date(purchase.purchasedAt).toLocaleDateString("ko-KR")} 구매
                        </span>
                      </div>
                    </div>

                    <div className="flex-shrink-0 flex items-center">
                      <Button size="sm" data-testid={`button-play-purchased-${video.id}`}>
                        <Play className="w-4 h-4 mr-1" />
                        재생
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="history" className="space-y-4">
            <Card className="p-6 fabric-texture bg-accent/30">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm text-muted-foreground mb-1">현재 잔액</div>
                  <TokenDisplay amount={userBalance} size="lg" showLabel />
                </div>
                <Button data-testid="button-charge-coins-history">코인 충전</Button>
              </div>
            </Card>

            {isLoadingTransactions ? (
              <div className="space-y-2">
                <Skeleton className="h-20 w-full" />
                <Skeleton className="h-20 w-full" />
                <Skeleton className="h-20 w-full" />
              </div>
            ) : transactions.length === 0 ? (
              <Card className="p-12 text-center">
                <h3 className="font-heading font-semibold text-lg mb-2">거래 내역이 없어요</h3>
                <p className="text-muted-foreground">코인을 충전하거나 영상을 구매하면 내역이 표시됩니다</p>
              </Card>
            ) : (
              <div className="space-y-2">
                {transactions.map((tx) => (
                  <Card key={tx.id} className="p-4" data-testid={`transaction-${tx.id}`}>
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-medium">{tx.description}</div>
                        <div className="text-sm text-muted-foreground">
                          {new Date(tx.createdAt).toLocaleDateString("ko-KR", {
                            year: "numeric",
                            month: "long",
                            day: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </div>
                      </div>
                      <div className={`font-semibold ${tx.amount > 0 ? "text-green-600 dark:text-green-400" : ""}`}>
                        {tx.amount > 0 ? "+" : ""}<TokenDisplay amount={Math.abs(tx.amount)} size="md" />
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
