import { useState } from "react";
import { Link } from "wouter";
import { Play, Clock, List, Lock, Eye, Flame } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";
import type { Course, Video } from "@shared/schema";

interface CourseCardProps {
  course: Course;
  featured?: boolean;
  suitabilityScore?: number;
}

function getSuitabilityBadgeStyle(score: number): { bg: string; text: string } {
  if (score >= 70) {
    return { bg: "bg-green-500/90 dark:bg-green-600/90", text: "text-white" };
  } else if (score >= 40) {
    return { bg: "bg-yellow-500/90 dark:bg-yellow-600/90", text: "text-white" };
  }
  return { bg: "bg-muted-foreground/70", text: "text-white" };
}

function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

function tokenToWon(tokens: number): string {
  const won = tokens * 100;
  return `${won}원`;
}

export function CourseCard({ course, featured = false, suitabilityScore }: CourseCardProps) {
  const [videos, setVideos] = useState<Video[] | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  
  const showSuitability = typeof suitabilityScore === "number" && Number.isFinite(suitabilityScore);
  const suitabilityStyle = showSuitability ? getSuitabilityBadgeStyle(suitabilityScore) : null;

  const fetchVideos = async () => {
    if (videos !== null || isLoading) return;
    
    setIsLoading(true);
    try {
      const response = await fetch(`/api/courses/${course.id}/videos`);
      if (response.ok) {
        const data = await response.json();
        setVideos(data);
      }
    } catch (error) {
      console.error("Failed to fetch videos:", error);
    } finally {
      setIsLoading(false);
    }
  };
  
  const minPrice = tokenToWon(course.minTokenPrice);
  const maxPrice = course.maxTokenPrice > course.minTokenPrice ? tokenToWon(course.maxTokenPrice) : null;
  
  return (
    <HoverCard openDelay={300} closeDelay={100} onOpenChange={(open) => open && fetchVideos()}>
      <HoverCardTrigger asChild>
        <Link href={`/course/${course.id}`}>
          <Card
            className={`group overflow-visible hover-elevate cursor-pointer ${
              featured ? "border-2 border-orange-500/30 bg-orange-500/5" : ""
            }`}
            data-testid={`card-course-${course.id}`}
          >
            <div className="fabric-texture bg-muted/50 rounded-t-lg p-2">
              <div className="relative aspect-video overflow-hidden rounded-lg">
                <img
                  src={course.thumbnailUrl || "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&h=450&fit=crop"}
                  alt={course.title}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <div className="w-12 h-12 rounded-full bg-white/90 flex items-center justify-center">
                    <Play className="w-5 h-5 text-foreground fill-current ml-0.5" />
                  </div>
                </div>
                {showSuitability && suitabilityStyle && (
                  <div 
                    className={`absolute top-2 left-2 px-2 py-1 rounded-md text-xs font-semibold ${suitabilityStyle.bg} ${suitabilityStyle.text}`}
                    data-testid={`badge-suitability-${course.id}`}
                  >
                    적합도 {Math.round(suitabilityScore)}%
                  </div>
                )}
                {featured && !showSuitability && (
                  <Badge 
                    variant="secondary" 
                    className="absolute top-2 left-2 bg-gradient-to-r from-orange-500 to-yellow-500 text-white border-0"
                    data-testid={`badge-featured-${course.id}`}
                  >
                    <Flame className="w-3 h-3 mr-1" />
                    인기
                  </Badge>
                )}
                <Badge variant="secondary" className="absolute top-2 right-2">
                  {course.totalVideos}개 영상
                </Badge>
              </div>
            </div>

            <div className="p-4 space-y-3">
              <h3 className="font-heading font-semibold text-lg line-clamp-2 leading-tight">
                {course.title}
              </h3>

              <div className="flex items-center gap-2">
                <Avatar className="w-6 h-6">
                  <AvatarImage src={course.creatorAvatarUrl || undefined} />
                  <AvatarFallback className="text-xs">{course.creatorName[0]}</AvatarFallback>
                </Avatar>
                <span className="text-sm text-muted-foreground">{course.creatorName}</span>
              </div>

              <div className="flex items-center justify-between gap-2 pt-1">
                <div className="flex items-center gap-1 text-sm text-muted-foreground">
                  <Clock className="w-4 h-4" />
                  <span>영상당</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-lg text-orange-500">{minPrice}</span>
                  {maxPrice && (
                    <span className="text-sm text-muted-foreground line-through">{maxPrice}</span>
                  )}
                </div>
              </div>
            </div>
          </Card>
        </Link>
      </HoverCardTrigger>
      
      <HoverCardContent 
        className="w-80 p-0" 
        side="right" 
        align="start"
        sideOffset={8}
        data-testid={`hover-curriculum-${course.id}`}
      >
        <div className="p-3 border-b bg-gradient-to-r from-orange-500/10 to-yellow-500/10">
          <div className="flex items-center gap-2">
            <List className="w-4 h-4 text-orange-500" />
            <span className="font-semibold text-sm">강의 목차</span>
            <Badge variant="secondary" className="ml-auto">
              {course.totalVideos}개
            </Badge>
          </div>
        </div>
        
        <div className="max-h-64 overflow-y-auto">
          {isLoading ? (
            <div className="p-4 space-y-2">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="w-5 h-5 rounded bg-muted animate-pulse" />
                  <div className="flex-1 h-4 bg-muted rounded animate-pulse" />
                </div>
              ))}
            </div>
          ) : videos && videos.length > 0 ? (
            <ul className="py-1">
              {videos.map((video, index) => (
                <li 
                  key={video.id}
                  className="flex items-start gap-3 px-3 py-2 hover-elevate"
                  data-testid={`curriculum-item-${video.id}`}
                >
                  <span className="w-5 h-5 flex items-center justify-center text-xs text-muted-foreground bg-muted rounded flex-shrink-0">
                    {index + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      {video.isPreview ? (
                        <Eye className="w-3 h-3 text-green-500 flex-shrink-0" />
                      ) : (
                        <Lock className="w-3 h-3 text-muted-foreground flex-shrink-0" />
                      )}
                      <span className="text-sm line-clamp-1">{video.title}</span>
                    </div>
                    <div className="flex items-center gap-2 mt-0.5 text-xs text-muted-foreground">
                      <span>{formatDuration(video.duration)}</span>
                      <span className="text-orange-500 font-medium">{tokenToWon(video.tokenPrice)}</span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="p-4 text-center text-sm text-muted-foreground">
              영상 목록을 불러올 수 없습니다
            </div>
          )}
        </div>
        
        <div className="p-2 border-t bg-muted/20">
          <p className="text-xs text-muted-foreground text-center">
            클릭하여 강의 상세 페이지로 이동
          </p>
        </div>
      </HoverCardContent>
    </HoverCard>
  );
}

export function CourseCardSkeleton() {
  return (
    <Card className="overflow-hidden">
      <div className="aspect-video bg-muted animate-pulse" />
      <div className="p-4 space-y-3">
        <div className="h-6 bg-muted rounded animate-pulse" />
        <div className="h-4 bg-muted rounded w-2/3 animate-pulse" />
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-full bg-muted animate-pulse" />
          <div className="h-4 bg-muted rounded w-1/3 animate-pulse" />
        </div>
      </div>
    </Card>
  );
}
