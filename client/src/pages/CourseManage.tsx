import { useState } from "react";
import { useParams, useLocation, Link } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import {
  Plus,
  GripVertical,
  ChevronDown,
  ChevronRight,
  Trash2,
  Edit,
  Video,
  FileText,
  ArrowLeft,
  Loader2,
  Save,
  Eye,
  EyeOff,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { TokenDisplay } from "@/components/TokenIcon";
import type { Course, Chapter, Section } from "@shared/schema";

export default function CourseManage() {
  const params = useParams<{ id: string }>();
  const courseId = params.id;
  const [, setLocation] = useLocation();
  const { user, isLoading: authLoading, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [expandedChapters, setExpandedChapters] = useState<Set<string>>(new Set());
  const [editingChapter, setEditingChapter] = useState<Chapter | null>(null);
  const [editingSection, setEditingSection] = useState<Section | null>(null);
  const [newChapterDialog, setNewChapterDialog] = useState(false);
  const [newSectionDialog, setNewSectionDialog] = useState<string | null>(null);

  const { data: course, isLoading: courseLoading } = useQuery<Course>({
    queryKey: ["/api/courses", courseId],
  });

  const { data: chapters = [], isLoading: chaptersLoading } = useQuery<Chapter[]>({
    queryKey: ["/api/courses", courseId, "chapters"],
    enabled: !!courseId,
  });

  const { data: sectionsMap = {} } = useQuery<Record<string, Section[]>>({
    queryKey: ["/api/course-sections", courseId],
    queryFn: async () => {
      const result: Record<string, Section[]> = {};
      for (const chapter of chapters) {
        const response = await fetch(`/api/chapters/${chapter.id}/sections`);
        if (response.ok) {
          result[chapter.id] = await response.json();
        }
      }
      return result;
    },
    enabled: chapters.length > 0,
  });

  const createChapterMutation = useMutation({
    mutationFn: async (data: { title: string; description?: string }) => {
      const orderIndex = chapters.length;
      return apiRequest("POST", `/api/courses/${courseId}/chapters`, { ...data, orderIndex });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/courses", courseId, "chapters"] });
      setNewChapterDialog(false);
      toast({ title: "챕터가 추가되었습니다" });
    },
    onError: () => {
      toast({ title: "챕터 추가 실패", variant: "destructive" });
    },
  });

  const updateChapterMutation = useMutation({
    mutationFn: async ({ id, ...data }: Partial<Chapter> & { id: string }) => {
      return apiRequest("PATCH", `/api/chapters/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/courses", courseId, "chapters"] });
      setEditingChapter(null);
      toast({ title: "챕터가 수정되었습니다" });
    },
    onError: () => {
      toast({ title: "챕터 수정 실패", variant: "destructive" });
    },
  });

  const deleteChapterMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("DELETE", `/api/chapters/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/courses", courseId, "chapters"] });
      toast({ title: "챕터가 삭제되었습니다" });
    },
    onError: () => {
      toast({ title: "챕터 삭제 실패", variant: "destructive" });
    },
  });

  const createSectionMutation = useMutation({
    mutationFn: async ({ chapterId, ...data }: { chapterId: string; title: string; type?: string; description?: string; tokenPrice?: number; isPreview?: boolean }) => {
      const existingSections = sectionsMap[chapterId] || [];
      const orderIndex = existingSections.length;
      return apiRequest("POST", `/api/chapters/${chapterId}/sections`, { ...data, orderIndex });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/course-sections", courseId] });
      setNewSectionDialog(null);
      toast({ title: "섹션이 추가되었습니다" });
    },
    onError: () => {
      toast({ title: "섹션 추가 실패", variant: "destructive" });
    },
  });

  const updateSectionMutation = useMutation({
    mutationFn: async ({ id, ...data }: Partial<Section> & { id: string }) => {
      return apiRequest("PATCH", `/api/sections/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/course-sections", courseId] });
      setEditingSection(null);
      toast({ title: "섹션이 수정되었습니다" });
    },
    onError: () => {
      toast({ title: "섹션 수정 실패", variant: "destructive" });
    },
  });

  const deleteSectionMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("DELETE", `/api/sections/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/course-sections", courseId] });
      toast({ title: "섹션이 삭제되었습니다" });
    },
    onError: () => {
      toast({ title: "섹션 삭제 실패", variant: "destructive" });
    },
  });

  const toggleChapter = (chapterId: string) => {
    setExpandedChapters((prev) => {
      const next = new Set(prev);
      if (next.has(chapterId)) {
        next.delete(chapterId);
      } else {
        next.add(chapterId);
      }
      return next;
    });
  };

  if (authLoading || courseLoading || chaptersLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="p-8 max-w-md text-center space-y-4">
          <h2 className="font-heading text-xl font-semibold">로그인이 필요합니다</h2>
          <p className="text-muted-foreground">강의를 관리하려면 먼저 로그인해주세요.</p>
          <Button onClick={() => setLocation("/home?login=true")} data-testid="button-login-prompt">
            로그인하기
          </Button>
        </Card>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="p-8 max-w-md text-center space-y-4">
          <h2 className="font-heading text-xl font-semibold">강의를 찾을 수 없습니다</h2>
          <p className="text-muted-foreground">존재하지 않는 강의이거나 접근 권한이 없습니다.</p>
          <Link href="/creator">
            <Button data-testid="button-back-dashboard">대시보드로 돌아가기</Button>
          </Link>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8">
      <div className="container mx-auto px-4 max-w-4xl">
        <div className="flex items-center gap-4 mb-8">
          <Link href="/creator">
            <Button variant="ghost" size="icon" data-testid="button-back">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div className="flex-1">
            <h1 className="font-heading text-2xl font-bold">{course.title}</h1>
            <p className="text-muted-foreground">강의 구성 관리</p>
          </div>
          <Link href={`/course/${courseId}`}>
            <Button variant="outline" className="gap-2" data-testid="button-preview-course">
              <Eye className="w-4 h-4" />
              미리보기
            </Button>
          </Link>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-heading font-semibold text-lg">챕터 목록</h2>
            <Dialog open={newChapterDialog} onOpenChange={setNewChapterDialog}>
              <DialogTrigger asChild>
                <Button className="gap-2" data-testid="button-add-chapter">
                  <Plus className="w-4 h-4" />
                  챕터 추가
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>새 챕터 추가</DialogTitle>
                  <DialogDescription>강의에 새로운 챕터를 추가합니다.</DialogDescription>
                </DialogHeader>
                <NewChapterForm
                  onSubmit={(data) => createChapterMutation.mutate(data)}
                  isPending={createChapterMutation.isPending}
                />
              </DialogContent>
            </Dialog>
          </div>

          {chapters.length === 0 ? (
            <Card className="p-8 text-center border-dashed border-2">
              <FileText className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="font-heading font-semibold mb-2">아직 챕터가 없습니다</h3>
              <p className="text-muted-foreground mb-4">첫 번째 챕터를 추가하여 강의 구성을 시작하세요.</p>
              <Button onClick={() => setNewChapterDialog(true)} className="gap-2" data-testid="button-add-first-chapter">
                <Plus className="w-4 h-4" />
                첫 번째 챕터 추가
              </Button>
            </Card>
          ) : (
            <div className="space-y-3">
              {chapters.map((chapter, index) => (
                <Card key={chapter.id} data-testid={`chapter-card-${chapter.id}`}>
                  <Collapsible
                    open={expandedChapters.has(chapter.id)}
                    onOpenChange={() => toggleChapter(chapter.id)}
                  >
                    <div className="p-4 flex items-center gap-3">
                      <div className="cursor-grab text-muted-foreground">
                        <GripVertical className="w-5 h-5" />
                      </div>
                      <CollapsibleTrigger className="flex items-center gap-2 flex-1 text-left" data-testid={`chapter-toggle-${chapter.id}`}>
                        {expandedChapters.has(chapter.id) ? (
                          <ChevronDown className="w-5 h-5 text-muted-foreground" />
                        ) : (
                          <ChevronRight className="w-5 h-5 text-muted-foreground" />
                        )}
                        <div className="flex-1">
                          <div className="font-medium">
                            {index + 1}. {chapter.title}
                          </div>
                          {chapter.description && (
                            <div className="text-sm text-muted-foreground line-clamp-1">{chapter.description}</div>
                          )}
                        </div>
                      </CollapsibleTrigger>
                      <Badge variant="secondary">
                        {(sectionsMap[chapter.id] || []).length}개 섹션
                      </Badge>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setEditingChapter(chapter)}
                        data-testid={`button-edit-chapter-${chapter.id}`}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => {
                          if (confirm("이 챕터를 삭제하시겠습니까? 포함된 모든 섹션도 함께 삭제됩니다.")) {
                            deleteChapterMutation.mutate(chapter.id);
                          }
                        }}
                        data-testid={`button-delete-chapter-${chapter.id}`}
                      >
                        <Trash2 className="w-4 h-4 text-destructive" />
                      </Button>
                    </div>
                    <CollapsibleContent>
                      <div className="px-4 pb-4 pt-0 space-y-2">
                        <div className="border-t pt-4">
                          {(sectionsMap[chapter.id] || []).map((section, sectionIndex) => (
                            <div
                              key={section.id}
                              className="flex items-center gap-3 p-3 rounded-md hover-elevate bg-muted/30 mb-2"
                              data-testid={`section-item-${section.id}`}
                            >
                              <div className="cursor-grab text-muted-foreground">
                                <GripVertical className="w-4 h-4" />
                              </div>
                              <div className="w-8 h-8 rounded bg-accent flex items-center justify-center flex-shrink-0">
                                {section.type === "video" ? (
                                  <Video className="w-4 h-4 text-muted-foreground" />
                                ) : (
                                  <FileText className="w-4 h-4 text-muted-foreground" />
                                )}
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="font-medium text-sm flex items-center gap-2">
                                  {sectionIndex + 1}. {section.title}
                                  {section.isPreview && (
                                    <Badge variant="outline" className="text-xs">미리보기</Badge>
                                  )}
                                </div>
                                {section.duration && (
                                  <div className="text-xs text-muted-foreground">
                                    {Math.floor(section.duration / 60)}:{String(section.duration % 60).padStart(2, "0")}
                                  </div>
                                )}
                              </div>
                              <TokenDisplay amount={section.tokenPrice} size="sm" />
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => setEditingSection(section)}
                                data-testid={`button-edit-section-${section.id}`}
                              >
                                <Edit className="w-4 h-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => {
                                  if (confirm("이 섹션을 삭제하시겠습니까?")) {
                                    deleteSectionMutation.mutate(section.id);
                                  }
                                }}
                                data-testid={`button-delete-section-${section.id}`}
                              >
                                <Trash2 className="w-4 h-4 text-destructive" />
                              </Button>
                            </div>
                          ))}
                          <Button
                            variant="outline"
                            size="sm"
                            className="w-full gap-2 border-dashed"
                            onClick={() => setNewSectionDialog(chapter.id)}
                            data-testid={`button-add-section-${chapter.id}`}
                          >
                            <Plus className="w-4 h-4" />
                            섹션 추가
                          </Button>
                        </div>
                      </div>
                    </CollapsibleContent>
                  </Collapsible>
                </Card>
              ))}
            </div>
          )}
        </div>

        <Dialog open={!!editingChapter} onOpenChange={() => setEditingChapter(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>챕터 수정</DialogTitle>
            </DialogHeader>
            {editingChapter && (
              <EditChapterForm
                chapter={editingChapter}
                onSubmit={(data) => updateChapterMutation.mutate({ id: editingChapter.id, ...data })}
                isPending={updateChapterMutation.isPending}
              />
            )}
          </DialogContent>
        </Dialog>

        <Dialog open={!!newSectionDialog} onOpenChange={() => setNewSectionDialog(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>새 섹션 추가</DialogTitle>
              <DialogDescription>챕터에 새로운 섹션을 추가합니다.</DialogDescription>
            </DialogHeader>
            {newSectionDialog && (
              <NewSectionForm
                chapterId={newSectionDialog}
                onSubmit={(data) => createSectionMutation.mutate({ chapterId: newSectionDialog, ...data })}
                isPending={createSectionMutation.isPending}
              />
            )}
          </DialogContent>
        </Dialog>

        <Dialog open={!!editingSection} onOpenChange={() => setEditingSection(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>섹션 수정</DialogTitle>
            </DialogHeader>
            {editingSection && (
              <EditSectionForm
                section={editingSection}
                onSubmit={(data) => updateSectionMutation.mutate({ id: editingSection.id, ...data })}
                isPending={updateSectionMutation.isPending}
              />
            )}
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}

function NewChapterForm({ onSubmit, isPending }: { onSubmit: (data: { title: string; description?: string }) => void; isPending: boolean }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onSubmit({ title: title.trim(), description: description.trim() || undefined });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="chapter-title">챕터 제목</Label>
        <Input
          id="chapter-title"
          placeholder="예: 기초 개념"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          data-testid="input-chapter-title"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="chapter-description">설명 (선택사항)</Label>
        <Textarea
          id="chapter-description"
          placeholder="이 챕터에서 다루는 내용을 간략히 설명해주세요"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          data-testid="input-chapter-description"
        />
      </div>
      <DialogFooter>
        <Button type="submit" disabled={!title.trim() || isPending} data-testid="button-submit-chapter">
          {isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
          추가
        </Button>
      </DialogFooter>
    </form>
  );
}

function EditChapterForm({ chapter, onSubmit, isPending }: { chapter: Chapter; onSubmit: (data: { title: string; description?: string }) => void; isPending: boolean }) {
  const [title, setTitle] = useState(chapter.title);
  const [description, setDescription] = useState(chapter.description || "");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onSubmit({ title: title.trim(), description: description.trim() || undefined });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="edit-chapter-title">챕터 제목</Label>
        <Input
          id="edit-chapter-title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          data-testid="input-edit-chapter-title"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="edit-chapter-description">설명</Label>
        <Textarea
          id="edit-chapter-description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          data-testid="input-edit-chapter-description"
        />
      </div>
      <DialogFooter>
        <Button type="submit" disabled={!title.trim() || isPending} data-testid="button-save-chapter">
          {isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
          저장
        </Button>
      </DialogFooter>
    </form>
  );
}

function NewSectionForm({ chapterId, onSubmit, isPending }: { chapterId: string; onSubmit: (data: { title: string; type?: string; description?: string; tokenPrice?: number; isPreview?: boolean }) => void; isPending: boolean }) {
  const [title, setTitle] = useState("");
  const [type, setType] = useState("video");
  const [description, setDescription] = useState("");
  const [tokenPrice, setTokenPrice] = useState(3);
  const [isPreview, setIsPreview] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onSubmit({
      title: title.trim(),
      type,
      description: description.trim() || undefined,
      tokenPrice,
      isPreview,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="section-title">섹션 제목</Label>
        <Input
          id="section-title"
          placeholder="예: React란 무엇인가?"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          data-testid="input-section-title"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="section-type">유형</Label>
        <Select value={type} onValueChange={setType}>
          <SelectTrigger id="section-type" data-testid="select-section-type">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="video">영상</SelectItem>
            <SelectItem value="asset">자료</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="section-description">설명 (선택사항)</Label>
        <Textarea
          id="section-description"
          placeholder="이 섹션에서 다루는 내용"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          data-testid="input-section-description"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="section-price">토큰 가격</Label>
        <Input
          id="section-price"
          type="number"
          min={0}
          value={tokenPrice}
          onChange={(e) => setTokenPrice(parseInt(e.target.value) || 0)}
          data-testid="input-section-price"
        />
      </div>
      <div className="flex items-center gap-3">
        <Switch
          id="section-preview"
          checked={isPreview}
          onCheckedChange={setIsPreview}
          data-testid="switch-section-preview"
        />
        <Label htmlFor="section-preview" className="flex items-center gap-2">
          {isPreview ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
          무료 미리보기
        </Label>
      </div>
      <DialogFooter>
        <Button type="submit" disabled={!title.trim() || isPending} data-testid="button-submit-section">
          {isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
          추가
        </Button>
      </DialogFooter>
    </form>
  );
}

function EditSectionForm({ section, onSubmit, isPending }: { section: Section; onSubmit: (data: Partial<Section>) => void; isPending: boolean }) {
  const [title, setTitle] = useState(section.title);
  const [type, setType] = useState(section.type);
  const [description, setDescription] = useState(section.description || "");
  const [tokenPrice, setTokenPrice] = useState(section.tokenPrice);
  const [isPreview, setIsPreview] = useState(section.isPreview);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onSubmit({
      title: title.trim(),
      type,
      description: description.trim() || null,
      tokenPrice,
      isPreview,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="edit-section-title">섹션 제목</Label>
        <Input
          id="edit-section-title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          data-testid="input-edit-section-title"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="edit-section-type">유형</Label>
        <Select value={type} onValueChange={setType}>
          <SelectTrigger id="edit-section-type" data-testid="select-edit-section-type">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="video">영상</SelectItem>
            <SelectItem value="asset">자료</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="edit-section-description">설명</Label>
        <Textarea
          id="edit-section-description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          data-testid="input-edit-section-description"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="edit-section-price">토큰 가격</Label>
        <Input
          id="edit-section-price"
          type="number"
          min={0}
          value={tokenPrice}
          onChange={(e) => setTokenPrice(parseInt(e.target.value) || 0)}
          data-testid="input-edit-section-price"
        />
      </div>
      <div className="flex items-center gap-3">
        <Switch
          id="edit-section-preview"
          checked={isPreview}
          onCheckedChange={setIsPreview}
          data-testid="switch-edit-section-preview"
        />
        <Label htmlFor="edit-section-preview" className="flex items-center gap-2">
          {isPreview ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
          무료 미리보기
        </Label>
      </div>
      <DialogFooter>
        <Button type="submit" disabled={!title.trim() || isPending} data-testid="button-save-section">
          {isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
          저장
        </Button>
      </DialogFooter>
    </form>
  );
}
