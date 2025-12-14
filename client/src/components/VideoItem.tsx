import { Play, Lock, Check, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { TokenPrice } from "./TokenIcon";
import { formatDuration } from "@/lib/mockData";
import type { Video } from "@shared/schema";

interface VideoItemProps {
  video: Video;
  isPurchased?: boolean;
  isPlaying?: boolean;
  onPurchase?: () => void;
  onPlay?: () => void;
}

export function VideoItem({ video, isPurchased = false, isPlaying = false, onPurchase, onPlay }: VideoItemProps) {
  const handleClick = () => {
    if (isPurchased || video.isPreview) {
      onPlay?.();
    }
  };

  return (
    <div
      className={`flex gap-4 p-3 rounded-lg transition-colors ${
        isPlaying ? "bg-primary/10" : "hover-elevate cursor-pointer"
      }`}
      onClick={handleClick}
      data-testid={`video-item-${video.id}`}
    >
      <div className="relative flex-shrink-0 w-32 sm:w-40">
        <div className="aspect-video rounded-md overflow-hidden bg-muted">
          <img
            src={video.thumbnailUrl || "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=400&h=225&fit=crop"}
            alt={video.title}
            className="w-full h-full object-cover"
          />
          {(!isPurchased && !video.isPreview) && (
            <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
              <Lock className="w-5 h-5 text-white" />
            </div>
          )}
          {(isPurchased || video.isPreview) && (
            <div className="absolute inset-0 bg-black/30 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center">
              <Play className="w-6 h-6 text-white fill-current" />
            </div>
          )}
        </div>
        <Badge variant="secondary" className="absolute bottom-1 right-1 text-xs px-1.5 py-0.5">
          {formatDuration(video.duration)}
        </Badge>
      </div>

      <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
        <div>
          <div className="flex items-start gap-2 mb-1">
            <h4 className="font-medium text-sm sm:text-base line-clamp-2 flex-1">
              {video.orderIndex}. {video.title}
            </h4>
            {video.isPreview && (
              <Badge variant="outline" className="flex-shrink-0 text-xs">
                <Eye className="w-3 h-3 mr-1" />
                미리보기
              </Badge>
            )}
            {isPurchased && !video.isPreview && (
              <Badge variant="secondary" className="flex-shrink-0 text-xs bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">
                <Check className="w-3 h-3 mr-1" />
                구매완료
              </Badge>
            )}
          </div>
          {video.description && (
            <p className="text-sm text-muted-foreground line-clamp-1">{video.description}</p>
          )}
        </div>

        <div className="flex items-center justify-between mt-2">
          <TokenPrice price={video.tokenPrice} size="sm" />
          
          {!isPurchased && !video.isPreview && (
            <Button
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                onPurchase?.();
              }}
              data-testid={`button-purchase-${video.id}`}
            >
              구매하기
            </Button>
          )}
          {(isPurchased || video.isPreview) && (
            <Button
              size="sm"
              variant="secondary"
              onClick={(e) => {
                e.stopPropagation();
                onPlay?.();
              }}
              data-testid={`button-play-${video.id}`}
            >
              <Play className="w-4 h-4 mr-1" />
              재생
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
