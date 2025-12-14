import { useState, useRef } from "react";
import { Link } from "wouter";
import {
  ArrowLeft,
  Upload,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Scissors,
  Type,
  Plus,
  Trash2,
  Save,
  Eye,
  ZoomIn,
  ZoomOut,
  Volume2,
  Maximize,
  ChevronDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";

interface Subtitle {
  id: string;
  startTime: number;
  endTime: number;
  text: string;
}

interface TrimRange {
  start: number;
  end: number;
}

export default function VideoEditor() {
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(180);
  const [zoom, setZoom] = useState(1);
  const [activeTab, setActiveTab] = useState("trim");
  const [trimRange, setTrimRange] = useState<TrimRange>({ start: 0, end: 100 });
  const [subtitles, setSubtitles] = useState<Subtitle[]>([
    { id: "1", startTime: 0, endTime: 5, text: "안녕하세요, 강의에 오신 것을 환영합니다." },
    { id: "2", startTime: 5, endTime: 12, text: "오늘은 React의 기본 개념에 대해 알아보겠습니다." },
    { id: "3", startTime: 12, endTime: 20, text: "먼저 컴포넌트가 무엇인지 살펴볼까요?" },
  ]);
  const [videoTitle, setVideoTitle] = useState("");
  const [videoDescription, setVideoDescription] = useState("");
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setVideoFile(file);
      setVideoUrl(URL.createObjectURL(file));
      setVideoTitle(file.name.replace(/\.[^/.]+$/, ""));
      toast({
        title: "영상 업로드 완료",
        description: `${file.name} 파일이 업로드되었습니다.`,
      });
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const formatTimeDetailed = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    const ms = Math.floor((seconds % 1) * 100);
    return `${mins}:${secs.toString().padStart(2, "0")}.${ms.toString().padStart(2, "0")}`;
  };

  const addSubtitle = () => {
    const newSubtitle: Subtitle = {
      id: Date.now().toString(),
      startTime: currentTime,
      endTime: Math.min(currentTime + 5, duration),
      text: "",
    };
    setSubtitles([...subtitles, newSubtitle]);
  };

  const updateSubtitle = (id: string, field: keyof Subtitle, value: string | number) => {
    setSubtitles(subtitles.map((s) => (s.id === id ? { ...s, [field]: value } : s)));
  };

  const deleteSubtitle = (id: string) => {
    setSubtitles(subtitles.filter((s) => s.id !== id));
  };

  const handleSave = () => {
    toast({
      title: "저장 완료",
      description: "영상 편집 내용이 저장되었습니다.",
    });
  };

  const handlePublish = () => {
    toast({
      title: "발행 완료!",
      description: "강의 영상이 성공적으로 발행되었습니다.",
    });
  };

  const progress = (currentTime / duration) * 100;
  const trimStartPercent = trimRange.start;
  const trimEndPercent = trimRange.end;

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-50 bg-background border-b">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link href="/creator">
              <Button variant="ghost" size="icon" data-testid="button-back-editor">
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </Link>
            <div className="flex-1 min-w-0">
              <Input
                value={videoTitle}
                onChange={(e) => setVideoTitle(e.target.value)}
                placeholder="영상 제목을 입력하세요"
                className="font-heading font-semibold text-lg border-0 bg-transparent px-0 focus-visible:ring-0"
                data-testid="input-video-title"
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={handleSave} data-testid="button-save-draft">
              <Save className="w-4 h-4 mr-2" />
              저장
            </Button>
            <Button variant="outline" data-testid="button-preview">
              <Eye className="w-4 h-4 mr-2" />
              미리보기
            </Button>
            <Button onClick={handlePublish} data-testid="button-publish">
              발행하기
            </Button>
          </div>
        </div>
      </header>

      <div className="flex-1 flex">
        <div className="flex-1 flex flex-col">
          {!videoUrl ? (
            <div className="flex-1 flex items-center justify-center p-8">
              <Card
                className="w-full max-w-2xl p-12 border-dashed border-2 text-center cursor-pointer hover-elevate"
                onClick={() => fileInputRef.current?.click()}
                data-testid="upload-zone"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="video/*"
                  onChange={handleFileUpload}
                  className="hidden"
                  data-testid="input-video-file"
                />
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-6">
                  <Upload className="w-8 h-8 text-primary" />
                </div>
                <h3 className="font-heading text-xl font-semibold mb-2">
                  영상 파일을 업로드하세요
                </h3>
                <p className="text-muted-foreground mb-6">
                  드래그 앤 드롭하거나 클릭하여 파일을 선택하세요
                </p>
                <div className="flex flex-wrap justify-center gap-2">
                  <Badge variant="outline">MP4</Badge>
                  <Badge variant="outline">MOV</Badge>
                  <Badge variant="outline">WebM</Badge>
                  <Badge variant="outline">최대 2GB</Badge>
                </div>
              </Card>
            </div>
          ) : (
            <>
              <div className="flex-1 bg-black flex items-center justify-center p-4">
                <div className="relative w-full max-w-4xl aspect-video bg-muted rounded-lg overflow-hidden">
                  <video
                    src={videoUrl}
                    className="w-full h-full object-contain"
                    onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
                    onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
                  />
                  
                  {subtitles
                    .filter((s) => currentTime >= s.startTime && currentTime <= s.endTime)
                    .map((s) => (
                      <div
                        key={s.id}
                        className="absolute bottom-12 left-1/2 -translate-x-1/2 bg-black/80 text-white px-4 py-2 rounded-lg text-center max-w-lg"
                      >
                        {s.text}
                      </div>
                    ))}
                </div>
              </div>

              <div className="bg-card border-t p-4 space-y-4">
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setCurrentTime(Math.max(0, currentTime - 5))}
                      data-testid="button-skip-back"
                    >
                      <SkipBack className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="default"
                      size="icon"
                      onClick={() => setIsPlaying(!isPlaying)}
                      data-testid="button-play-pause"
                    >
                      {isPlaying ? (
                        <Pause className="w-4 h-4" />
                      ) : (
                        <Play className="w-4 h-4 ml-0.5" />
                      )}
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setCurrentTime(Math.min(duration, currentTime + 5))}
                      data-testid="button-skip-forward"
                    >
                      <SkipForward className="w-4 h-4" />
                    </Button>
                  </div>

                  <div className="flex items-center gap-2 text-sm font-mono">
                    <span>{formatTimeDetailed(currentTime)}</span>
                    <span className="text-muted-foreground">/</span>
                    <span className="text-muted-foreground">{formatTimeDetailed(duration)}</span>
                  </div>

                  <div className="flex-1" />

                  <div className="flex items-center gap-2">
                    <Button variant="ghost" size="icon">
                      <Volume2 className="w-4 h-4" />
                    </Button>
                    <Slider
                      value={[70]}
                      max={100}
                      step={1}
                      className="w-24"
                    />
                  </div>

                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setZoom(Math.max(0.5, zoom - 0.25))}
                      data-testid="button-zoom-out"
                    >
                      <ZoomOut className="w-4 h-4" />
                    </Button>
                    <span className="text-sm w-12 text-center">{Math.round(zoom * 100)}%</span>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setZoom(Math.min(2, zoom + 0.25))}
                      data-testid="button-zoom-in"
                    >
                      <ZoomIn className="w-4 h-4" />
                    </Button>
                  </div>

                  <Button variant="ghost" size="icon">
                    <Maximize className="w-4 h-4" />
                  </Button>
                </div>

                <div className="relative h-16 bg-muted rounded-lg overflow-hidden">
                  <div
                    className="absolute inset-y-0 bg-primary/20"
                    style={{
                      left: `${trimStartPercent}%`,
                      right: `${100 - trimEndPercent}%`,
                    }}
                  />
                  
                  <div className="absolute inset-y-0 left-0 right-0 flex items-center px-2">
                    {Array.from({ length: Math.ceil(duration / 10) }).map((_, i) => (
                      <div
                        key={i}
                        className="flex-1 h-8 border-r border-muted-foreground/20 flex items-end pb-1"
                      >
                        <span className="text-xs text-muted-foreground pl-1">
                          {formatTime(i * 10)}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div
                    className="absolute top-0 bottom-0 w-0.5 bg-primary z-10 timeline-playhead"
                    style={{ left: `${progress}%` }}
                  >
                    <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-3 h-3 bg-primary rounded-full" />
                  </div>

                  <div
                    className="absolute top-0 bottom-0 w-1 bg-primary cursor-ew-resize timeline-handle"
                    style={{ left: `${trimStartPercent}%` }}
                  />
                  <div
                    className="absolute top-0 bottom-0 w-1 bg-primary cursor-ew-resize timeline-handle"
                    style={{ left: `${trimEndPercent}%` }}
                  />

                  {subtitles.map((s) => (
                    <div
                      key={s.id}
                      className="absolute bottom-1 h-3 bg-blue-500/60 rounded-sm cursor-pointer"
                      style={{
                        left: `${(s.startTime / duration) * 100}%`,
                        width: `${((s.endTime - s.startTime) / duration) * 100}%`,
                      }}
                      onClick={() => setCurrentTime(s.startTime)}
                    />
                  ))}
                </div>
              </div>
            </>
          )}
        </div>

        <div className="w-80 lg:w-96 border-l bg-card flex flex-col">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
            <TabsList className="w-full grid grid-cols-2 rounded-none border-b">
              <TabsTrigger value="trim" className="gap-2" data-testid="tab-trim">
                <Scissors className="w-4 h-4" />
                자르기
              </TabsTrigger>
              <TabsTrigger value="subtitles" className="gap-2" data-testid="tab-subtitles">
                <Type className="w-4 h-4" />
                자막
              </TabsTrigger>
            </TabsList>

            <ScrollArea className="flex-1">
              <TabsContent value="trim" className="p-4 space-y-6 mt-0">
                <div className="space-y-4">
                  <h3 className="font-heading font-semibold">영상 자르기</h3>
                  <p className="text-sm text-muted-foreground">
                    시작점과 끝점을 조절하여 영상을 트리밍하세요.
                  </p>

                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label>시작 지점</Label>
                      <div className="flex items-center gap-2">
                        <Input
                          value={formatTimeDetailed((trimRange.start / 100) * duration)}
                          readOnly
                          className="font-mono text-sm"
                          data-testid="input-trim-start"
                        />
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setTrimRange({ ...trimRange, start: progress })}
                          data-testid="button-set-start"
                        >
                          현재 위치
                        </Button>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label>끝 지점</Label>
                      <div className="flex items-center gap-2">
                        <Input
                          value={formatTimeDetailed((trimRange.end / 100) * duration)}
                          readOnly
                          className="font-mono text-sm"
                          data-testid="input-trim-end"
                        />
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setTrimRange({ ...trimRange, end: progress })}
                          data-testid="button-set-end"
                        >
                          현재 위치
                        </Button>
                      </div>
                    </div>

                    <Separator />

                    <div className="space-y-2">
                      <Label>결과 영상 길이</Label>
                      <div className="text-2xl font-heading font-bold">
                        {formatTimeDetailed(((trimRange.end - trimRange.start) / 100) * duration)}
                      </div>
                    </div>
                  </div>
                </div>

                <Separator />

                <div className="space-y-4">
                  <h3 className="font-heading font-semibold">영상 정보</h3>
                  
                  <div className="space-y-2">
                    <Label htmlFor="description">영상 설명</Label>
                    <Textarea
                      id="description"
                      value={videoDescription}
                      onChange={(e) => setVideoDescription(e.target.value)}
                      placeholder="영상에 대한 설명을 입력하세요..."
                      rows={4}
                      data-testid="input-video-description"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>토큰 가격</Label>
                    <Select defaultValue="3">
                      <SelectTrigger data-testid="select-token-price">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1">1 코인</SelectItem>
                        <SelectItem value="2">2 코인</SelectItem>
                        <SelectItem value="3">3 코인</SelectItem>
                        <SelectItem value="4">4 코인</SelectItem>
                        <SelectItem value="5">5 코인</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="subtitles" className="p-4 space-y-4 mt-0">
                <div className="flex items-center justify-between">
                  <h3 className="font-heading font-semibold">자막 목록</h3>
                  <Button size="sm" onClick={addSubtitle} data-testid="button-add-subtitle">
                    <Plus className="w-4 h-4 mr-1" />
                    추가
                  </Button>
                </div>

                <p className="text-sm text-muted-foreground">
                  자막을 추가하고 타이밍을 조절하세요. 현재 재생 위치에 자막이 추가됩니다.
                </p>

                <div className="space-y-3">
                  {subtitles.map((subtitle, index) => (
                    <Card key={subtitle.id} className="p-3 space-y-3" data-testid={`subtitle-item-${subtitle.id}`}>
                      <div className="flex items-center justify-between">
                        <Badge variant="secondary">#{index + 1}</Badge>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="w-8 h-8 text-destructive"
                          onClick={() => deleteSubtitle(subtitle.id)}
                          data-testid={`button-delete-subtitle-${subtitle.id}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div className="space-y-1">
                          <Label className="text-xs">시작</Label>
                          <Input
                            type="number"
                            value={subtitle.startTime}
                            onChange={(e) =>
                              updateSubtitle(subtitle.id, "startTime", parseFloat(e.target.value) || 0)
                            }
                            className="text-sm font-mono"
                            step="0.1"
                            data-testid={`input-subtitle-start-${subtitle.id}`}
                          />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs">끝</Label>
                          <Input
                            type="number"
                            value={subtitle.endTime}
                            onChange={(e) =>
                              updateSubtitle(subtitle.id, "endTime", parseFloat(e.target.value) || 0)
                            }
                            className="text-sm font-mono"
                            step="0.1"
                            data-testid={`input-subtitle-end-${subtitle.id}`}
                          />
                        </div>
                      </div>

                      <Textarea
                        value={subtitle.text}
                        onChange={(e) => updateSubtitle(subtitle.id, "text", e.target.value)}
                        placeholder="자막 텍스트를 입력하세요..."
                        rows={2}
                        className="text-sm"
                        data-testid={`input-subtitle-text-${subtitle.id}`}
                      />

                      <Button
                        variant="ghost"
                        size="sm"
                        className="w-full"
                        onClick={() => setCurrentTime(subtitle.startTime)}
                        data-testid={`button-goto-subtitle-${subtitle.id}`}
                      >
                        <Play className="w-3 h-3 mr-1" />
                        이 위치로 이동
                      </Button>
                    </Card>
                  ))}

                  {subtitles.length === 0 && (
                    <div className="text-center py-8 text-muted-foreground">
                      <Type className="w-8 h-8 mx-auto mb-2 opacity-50" />
                      <p className="text-sm">아직 자막이 없습니다</p>
                      <p className="text-xs">위의 추가 버튼을 눌러 자막을 추가하세요</p>
                    </div>
                  )}
                </div>
              </TabsContent>
            </ScrollArea>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
