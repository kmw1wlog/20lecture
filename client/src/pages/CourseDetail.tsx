import { useState } from "react";
import { useRoute, Link } from "wouter";
import { ArrowLeft, Play, Share2, Heart, Clock, Users, Star, Loader2, MessageSquare } from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { VideoItem } from "@/components/VideoItem";
import { TokenDisplay, TokenPrice } from "@/components/TokenIcon";
import { formatDuration } from "@/lib/mockData";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";
import type { Course, Video, Purchase, Review, User } from "@shared/schema";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";

interface ReviewWithUser extends Review {
  user?: User;
}

interface ReviewsResponse {
  reviews: ReviewWithUser[];
  averageRating: number | null;
  reviewCount: number;
}

export default function CourseDetail() {
  const [, params] = useRoute("/course/:id");
  const courseId = params?.id || "";
  
  const [selectedVideo, setSelectedVideo] = useState<string | null>(null);
  const [purchaseDialogOpen, setPurchaseDialogOpen] = useState(false);
  const [videoToPurchase, setVideoToPurchase] = useState<Video | null>(null);
  const { toast } = useToast();
  const { user, isAuthenticated } = useAuth();

  const { data: course, isLoading: isLoadingCourse } = useQuery<Course>({
    queryKey: ["/api/courses", courseId],
    queryFn: async () => {
      const res = await fetch(`/api/courses/${courseId}`);
      if (!res.ok) throw new Error("Course not found");
      return res.json();
    },
    enabled: !!courseId,
  });

  const { data: videos = [], isLoading: isLoadingVideos } = useQuery<Video[]>({
    queryKey: ["/api/courses", courseId, "videos"],
    queryFn: async () => {
      const res = await fetch(`/api/courses/${courseId}/videos`);
      if (!res.ok) throw new Error("Failed to fetch videos");
      return res.json();
    },
    enabled: !!courseId,
  });

  const { data: purchases = [] } = useQuery<Purchase[]>({
    queryKey: ["/api/purchases/my"],
    queryFn: async () => {
      const res = await fetch("/api/purchases/my", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch purchases");
      return res.json();
    },
    enabled: isAuthenticated,
  });

  const { data: reviewsData, isLoading: isLoadingReviews } = useQuery<ReviewsResponse>({
    queryKey: ["/api/courses", courseId, "reviews"],
    queryFn: async () => {
      const res = await fetch(`/api/courses/${courseId}/reviews`);
      if (!res.ok) throw new Error("Failed to fetch reviews");
      return res.json();
    },
    enabled: !!courseId,
  });

  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [hoveredStar, setHoveredStar] = useState(0);

  const reviewMutation = useMutation({
    mutationFn: async ({ rating, comment }: { rating: number; comment: string }) => {
      return apiRequest("POST", "/api/reviews", {
        courseId,
        rating,
        comment: comment || undefined,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/courses", courseId, "reviews"] });
      toast({
        title: "리뷰 등록 완료",
        description: "리뷰가 성공적으로 등록되었습니다.",
      });
      setReviewComment("");
      setReviewRating(5);
    },
    onError: (error: Error) => {
      toast({
        title: "리뷰 등록 실패",
        description: error.message || "리뷰 등록에 실패했습니다.",
        variant: "destructive",
      });
    },
  });

  const userBalance = user?.tokenBalance ?? 0;
  const reviews = reviewsData?.reviews ?? [];
  const averageRating = reviewsData?.averageRating ?? null;
  const reviewCount = reviewsData?.reviewCount ?? 0;
  const userHasReviewed = reviews.some((r) => r.userId === user?.id);
  const purchasedVideoIds = purchases.map((p) => p.videoId);

  const purchaseMutation = useMutation({
    mutationFn: async (video: Video) => {
      return apiRequest("POST", "/api/purchases", {
        videoId: video.id,
      });
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["/api/purchases/my"] });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast({
        title: "구매 완료!",
        description: `"${variables.title}" 영상을 구매했습니다.`,
      });
      setPurchaseDialogOpen(false);
      setVideoToPurchase(null);
    },
    onError: (error: Error) => {
      toast({
        title: "구매 실패",
        description: error.message || "영상 구매에 실패했습니다.",
        variant: "destructive",
      });
    },
  });

  if (isLoadingCourse) {
    return (
      <div className="min-h-screen">
        <div className="bg-card/50 border-b">
          <div className="container mx-auto px-4 py-4">
            <Skeleton className="h-9 w-24" />
          </div>
        </div>
        <div className="container mx-auto px-4 py-8">
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-8">
              <Skeleton className="aspect-video rounded-xl" />
              <div className="space-y-4">
                <Skeleton className="h-6 w-24" />
                <Skeleton className="h-10 w-3/4" />
                <Skeleton className="h-20 w-full" />
              </div>
            </div>
            <div className="lg:col-span-1">
              <Skeleton className="h-80 rounded-lg" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <h1 className="text-2xl font-heading font-semibold">강의를 찾을 수 없습니다</h1>
          <Link href="/">
            <Button>홈으로 돌아가기</Button>
          </Link>
        </div>
      </div>
    );
  }

  const totalDuration = videos.reduce((acc, v) => acc + v.duration, 0);
  const totalTokens = videos.reduce((acc, v) => acc + v.tokenPrice, 0);
  const purchasedCount = videos.filter((v) => purchasedVideoIds.includes(v.id) || v.isPreview).length;

  const handlePurchase = (video: Video) => {
    if (!isAuthenticated) {
      toast({
        title: "로그인 필요",
        description: "영상을 구매하려면 먼저 로그인해주세요.",
        variant: "destructive",
      });
      window.location.href = "/api/login";
      return;
    }
    setVideoToPurchase(video);
    setPurchaseDialogOpen(true);
  };

  const confirmPurchase = () => {
    if (videoToPurchase) {
      purchaseMutation.mutate(videoToPurchase);
    }
  };

  const previewVideo = videos.find((v) => v.isPreview);

  return (
    <div className="min-h-screen pb-16">
      <div className="bg-card/50 border-b">
        <div className="container mx-auto px-4 py-4">
          <Link href="/">
            <Button variant="ghost" size="sm" className="gap-2" data-testid="button-back">
              <ArrowLeft className="w-4 h-4" />
              뒤로가기
            </Button>
          </Link>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <div className="relative aspect-video rounded-xl overflow-hidden bg-muted">
              <img
                src={course.thumbnailUrl || "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=1200&h=675&fit=crop"}
                alt={course.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                <Button
                  size="lg"
                  className="gap-2 rounded-full"
                  onClick={() => previewVideo && setSelectedVideo(previewVideo.id)}
                  data-testid="button-play-preview"
                >
                  <Play className="w-5 h-5 fill-current" />
                  미리보기 재생
                </Button>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                <Badge variant="secondary">{course.category}</Badge>
                {averageRating !== null && (
                  <Badge variant="outline" className="gap-1" data-testid="badge-average-rating">
                    <Star className="w-3 h-3 fill-current text-yellow-500" />
                    {averageRating.toFixed(1)} ({reviewCount}개 리뷰)
                  </Badge>
                )}
              </div>
              
              <h1 className="font-heading text-2xl sm:text-3xl font-bold">{course.title}</h1>
              
              <p className="text-muted-foreground leading-relaxed">{course.description}</p>

              <div className="flex flex-wrap items-center gap-6 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  <span>총 {formatDuration(totalDuration)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4" />
                  <span>수강생 1,234명</span>
                </div>
              </div>
            </div>

            <Separator />

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-heading text-xl font-semibold">강의 목차</h2>
                <span className="text-sm text-muted-foreground">
                  {purchasedCount}/{videos.length}개 영상 이용 가능
                </span>
              </div>

              <Accordion type="single" collapsible defaultValue="section-1">
                <AccordionItem value="section-1" className="border rounded-lg px-4">
                  <AccordionTrigger className="py-4">
                    <div className="flex items-center gap-3">
                      <span className="font-medium">전체 영상</span>
                      <Badge variant="secondary">{videos.length}개</Badge>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="space-y-2 pb-4">
                      {videos.map((video) => (
                        <VideoItem
                          key={video.id}
                          video={video}
                          isPurchased={purchasedVideoIds.includes(video.id)}
                          isPlaying={selectedVideo === video.id}
                          onPurchase={() => handlePurchase(video)}
                          onPlay={() => setSelectedVideo(video.id)}
                        />
                      ))}
                    </div>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </div>

            <Separator />

            <div className="space-y-6" data-testid="section-reviews">
              <div className="flex items-center justify-between gap-4">
                <h2 className="font-heading text-xl font-semibold flex items-center gap-2">
                  <MessageSquare className="w-5 h-5" />
                  수강 후기
                </h2>
                {averageRating !== null && (
                  <div className="flex items-center gap-2">
                    <div className="flex items-center">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`w-4 h-4 ${star <= Math.round(averageRating) ? "fill-yellow-500 text-yellow-500" : "text-muted-foreground"}`}
                        />
                      ))}
                    </div>
                    <span className="font-medium">{averageRating.toFixed(1)}</span>
                    <span className="text-sm text-muted-foreground">({reviewCount}개)</span>
                  </div>
                )}
              </div>

              {isAuthenticated && !userHasReviewed && (
                <Card className="p-4" data-testid="card-review-form">
                  <div className="space-y-4">
                    <div className="flex items-center gap-4">
                      <Avatar className="w-10 h-10">
                        <AvatarImage src={user?.profileImageUrl || undefined} />
                        <AvatarFallback>{user?.firstName?.[0] || "U"}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <div className="font-medium">{user?.firstName} {user?.lastName}</div>
                        <div className="flex items-center gap-1">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              type="button"
                              className="focus:outline-none"
                              onClick={() => setReviewRating(star)}
                              onMouseEnter={() => setHoveredStar(star)}
                              onMouseLeave={() => setHoveredStar(0)}
                              data-testid={`button-star-${star}`}
                            >
                              <Star
                                className={`w-5 h-5 transition-colors ${
                                  star <= (hoveredStar || reviewRating)
                                    ? "fill-yellow-500 text-yellow-500"
                                    : "text-muted-foreground"
                                }`}
                              />
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                    <Textarea
                      placeholder="이 강의에 대한 후기를 남겨주세요..."
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      className="resize-none"
                      data-testid="input-review-comment"
                    />
                    <div className="flex justify-end">
                      <Button
                        onClick={() => reviewMutation.mutate({ rating: reviewRating, comment: reviewComment })}
                        disabled={reviewMutation.isPending}
                        data-testid="button-submit-review"
                      >
                        {reviewMutation.isPending ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            등록 중...
                          </>
                        ) : (
                          "후기 등록"
                        )}
                      </Button>
                    </div>
                  </div>
                </Card>
              )}

              {!isAuthenticated && (
                <Card className="p-4 text-center">
                  <p className="text-muted-foreground mb-3">리뷰를 작성하려면 로그인이 필요합니다.</p>
                  <Button variant="outline" onClick={() => window.location.href = "/api/login"} data-testid="button-login-for-review">
                    로그인하기
                  </Button>
                </Card>
              )}

              {userHasReviewed && (
                <Card className="p-4 bg-accent/20">
                  <p className="text-muted-foreground text-center">이미 이 강의에 대한 리뷰를 작성하셨습니다.</p>
                </Card>
              )}

              {isLoadingReviews ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="flex gap-4">
                      <Skeleton className="w-10 h-10 rounded-full" />
                      <div className="flex-1 space-y-2">
                        <Skeleton className="h-4 w-24" />
                        <Skeleton className="h-3 w-20" />
                        <Skeleton className="h-16 w-full" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : reviews.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  아직 등록된 후기가 없습니다. 첫 번째 후기를 남겨보세요!
                </div>
              ) : (
                <div className="space-y-4">
                  {reviews.map((review) => (
                    <div key={review.id} className="flex gap-4 py-4 border-b last:border-b-0" data-testid={`review-item-${review.id}`}>
                      <Avatar className="w-10 h-10">
                        <AvatarImage src={review.user?.profileImageUrl || undefined} />
                        <AvatarFallback>{review.user?.firstName?.[0] || "U"}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1 space-y-2">
                        <div className="flex items-center justify-between gap-4">
                          <div>
                            <div className="font-medium">{review.user?.firstName} {review.user?.lastName}</div>
                            <div className="flex items-center gap-1">
                              {[1, 2, 3, 4, 5].map((star) => (
                                <Star
                                  key={star}
                                  className={`w-3 h-3 ${star <= review.rating ? "fill-yellow-500 text-yellow-500" : "text-muted-foreground"}`}
                                />
                              ))}
                            </div>
                          </div>
                          <span className="text-xs text-muted-foreground">
                            {review.createdAt ? new Date(review.createdAt).toLocaleDateString("ko-KR") : ""}
                          </span>
                        </div>
                        {review.comment && (
                          <p className="text-sm leading-relaxed">{review.comment}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-6">
              <Card className="p-6 space-y-6">
                <div className="flex items-center gap-4">
                  <Avatar className="w-14 h-14">
                    <AvatarImage src={course.creatorAvatarUrl || undefined} />
                    <AvatarFallback className="text-lg">{course.creatorName[0]}</AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="font-semibold">{course.creatorName}</div>
                    <div className="text-sm text-muted-foreground">크리에이터</div>
                  </div>
                </div>

                <Separator />

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">영상 수</span>
                    <span className="font-medium">{videos.length}개</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">전체 재생시간</span>
                    <span className="font-medium">{formatDuration(totalDuration)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">영상당 가격</span>
                    <TokenPrice price={course.minTokenPrice} originalPrice={course.maxTokenPrice > course.minTokenPrice ? course.maxTokenPrice : undefined} />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">전체 구매 시</span>
                    <TokenDisplay amount={totalTokens} size="md" showLabel />
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button variant="outline" size="icon" data-testid="button-share">
                    <Share2 className="w-4 h-4" />
                  </Button>
                  <Button variant="outline" size="icon" data-testid="button-favorite">
                    <Heart className="w-4 h-4" />
                  </Button>
                  <Button className="flex-1" data-testid="button-buy-all">
                    전체 구매하기
                  </Button>
                </div>
              </Card>

              <Card className="p-6 fabric-texture bg-accent/30">
                <div className="space-y-3">
                  <h3 className="font-heading font-semibold">내 코인 잔액</h3>
                  <TokenDisplay amount={userBalance} size="lg" showLabel />
                  <Button variant="outline" className="w-full" data-testid="button-charge-coins">
                    코인 충전하기
                  </Button>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </div>

      <Dialog open={purchaseDialogOpen} onOpenChange={setPurchaseDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>영상 구매</DialogTitle>
            <DialogDescription>
              "{videoToPurchase?.title}" 영상을 구매하시겠습니까?
            </DialogDescription>
          </DialogHeader>
          
          {videoToPurchase && (
            <div className="py-4 space-y-4">
              <div className="flex items-center justify-between">
                <span>영상 가격</span>
                <TokenPrice price={videoToPurchase.tokenPrice} size="md" />
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <span>내 잔액</span>
                <TokenDisplay amount={userBalance} size="md" showLabel />
              </div>
              <div className="flex items-center justify-between font-medium">
                <span>결제 후 잔액</span>
                <TokenDisplay amount={userBalance - videoToPurchase.tokenPrice} size="md" showLabel />
              </div>
              {userBalance < videoToPurchase.tokenPrice && (
                <div className="text-sm text-destructive">
                  잔액이 부족합니다. 코인을 충전해주세요.
                </div>
              )}
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setPurchaseDialogOpen(false)}>
              취소
            </Button>
            <Button 
              onClick={confirmPurchase} 
              disabled={!videoToPurchase || userBalance < videoToPurchase.tokenPrice || purchaseMutation.isPending}
              data-testid="button-confirm-video-purchase"
            >
              {purchaseMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  처리 중...
                </>
              ) : (
                "구매하기"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
