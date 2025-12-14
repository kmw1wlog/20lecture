import { useState } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { User, ArrowLeft, Save, Loader2, Sparkles, Shield } from "lucide-react";

const profileFormSchema = z.object({
  firstName: z.string().min(1, "이름을 입력해주세요"),
  lastName: z.string().optional(),
  profileImageUrl: z.string().url("올바른 URL 형식이 아닙니다").optional().or(z.literal("")),
});

type ProfileFormValues = z.infer<typeof profileFormSchema>;

export default function AccountSettings() {
  const [, setLocation] = useLocation();
  const { user, isLoading, isAuthenticated } = useAuth();
  const { toast } = useToast();

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      firstName: user?.firstName || "",
      lastName: user?.lastName || "",
      profileImageUrl: user?.profileImageUrl || "",
    },
    values: {
      firstName: user?.firstName || "",
      lastName: user?.lastName || "",
      profileImageUrl: user?.profileImageUrl || "",
    },
  });

  const updateProfileMutation = useMutation({
    mutationFn: async (data: ProfileFormValues) => {
      const response = await apiRequest("PATCH", `/api/users/${user?.id}/profile`, data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast({
        title: "프로필 업데이트 완료",
        description: "계정 정보가 성공적으로 변경되었습니다.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "업데이트 실패",
        description: error.message || "다시 시도해주세요",
        variant: "destructive",
      });
    },
  });

  const updateCreatorMutation = useMutation({
    mutationFn: async (isCreator: boolean) => {
      const response = await apiRequest("PATCH", `/api/users/${user?.id}/creator`, { isCreator });
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast({
        title: data.isCreator ? "크리에이터 등록 완료" : "크리에이터 해제 완료",
        description: data.isCreator 
          ? "이제 강의를 만들고 판매할 수 있습니다!" 
          : "크리에이터 모드가 해제되었습니다.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "상태 변경 실패",
        description: error.message || "다시 시도해주세요",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: ProfileFormValues) => {
    updateProfileMutation.mutate(data);
  };

  const handleCreatorToggle = (checked: boolean) => {
    updateCreatorMutation.mutate(checked);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="container mx-auto px-4 py-12">
        <Card className="max-w-md mx-auto">
          <CardContent className="pt-6 text-center">
            <Shield className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
            <h2 className="text-xl font-heading font-semibold mb-2">로그인이 필요합니다</h2>
            <p className="text-muted-foreground mb-4">계정 설정에 접근하려면 먼저 로그인해주세요.</p>
            <Button onClick={() => setLocation("/")} data-testid="button-go-home">홈으로 돌아가기</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <div className="mb-6">
        <Button 
          variant="ghost" 
          className="gap-2 mb-4"
          onClick={() => setLocation("/")}
          data-testid="button-back"
        >
          <ArrowLeft className="w-4 h-4" />
          홈으로
        </Button>
        <h1 className="font-heading text-3xl font-bold">계정 설정</h1>
        <p className="text-muted-foreground mt-1">계정 정보를 관리하고 크리에이터로 등록하세요</p>
      </div>

      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 font-heading">
              <User className="w-5 h-5" />
              프로필 정보
            </CardTitle>
            <CardDescription>
              다른 사용자에게 표시되는 프로필 정보입니다
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4 mb-6">
              <Avatar className="w-20 h-20" data-testid="avatar-profile">
                <AvatarImage src={form.watch("profileImageUrl") || user?.profileImageUrl || undefined} className="object-cover" />
                <AvatarFallback className="text-2xl">
                  <User className="w-8 h-8" />
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="font-medium">{user?.firstName || user?.username || "사용자"}</p>
                <p className="text-sm text-muted-foreground">{user?.email}</p>
              </div>
            </div>

            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="firstName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>이름</FormLabel>
                        <FormControl>
                          <Input 
                            {...field} 
                            placeholder="홍길동" 
                            data-testid="input-first-name"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="lastName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>성 (선택)</FormLabel>
                        <FormControl>
                          <Input 
                            {...field} 
                            placeholder="(선택)" 
                            data-testid="input-last-name"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="profileImageUrl"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>프로필 이미지 URL</FormLabel>
                      <FormControl>
                        <Input 
                          {...field} 
                          placeholder="https://example.com/image.jpg" 
                          data-testid="input-profile-image"
                        />
                      </FormControl>
                      <FormDescription>
                        프로필에 표시할 이미지의 URL을 입력하세요
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button 
                  type="submit" 
                  className="gap-2"
                  disabled={updateProfileMutation.isPending}
                  data-testid="button-save-profile"
                >
                  {updateProfileMutation.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Save className="w-4 h-4" />
                  )}
                  저장하기
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 font-heading">
              <Sparkles className="w-5 h-5" />
              크리에이터 설정
            </CardTitle>
            <CardDescription>
              크리에이터로 등록하면 강의를 만들고 판매할 수 있습니다
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <p className="font-medium">크리에이터 모드</p>
                <p className="text-sm text-muted-foreground">
                  {user?.isCreator 
                    ? "크리에이터로 활동 중입니다" 
                    : "크리에이터로 등록하고 강의를 판매해보세요"}
                </p>
              </div>
              <Switch
                checked={user?.isCreator || false}
                onCheckedChange={handleCreatorToggle}
                disabled={updateCreatorMutation.isPending}
                data-testid="switch-creator-mode"
              />
            </div>
            
            {user?.isCreator && (
              <>
                <Separator className="my-4" />
                <div className="text-sm text-muted-foreground">
                  <p className="mb-2">크리에이터 혜택:</p>
                  <ul className="list-disc list-inside space-y-1">
                    <li>강의 및 영상 업로드</li>
                    <li>토큰 수익 창출</li>
                    <li>수강생 관리 및 통계 확인</li>
                    <li>크리에이터 대시보드 접근</li>
                  </ul>
                </div>
                <Button 
                  variant="outline" 
                  className="mt-4 gap-2"
                  onClick={() => setLocation("/creator")}
                  data-testid="button-go-to-dashboard"
                >
                  크리에이터 대시보드로 이동
                </Button>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-heading">계정 정보</CardTitle>
            <CardDescription>
              기본 계정 정보입니다 (변경 불가)
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm text-muted-foreground">이메일</p>
              <p className="font-medium" data-testid="text-email">{user?.email || "-"}</p>
            </div>
            {user?.username && (
              <div>
                <p className="text-sm text-muted-foreground">사용자 이름</p>
                <p className="font-medium" data-testid="text-username">{user.username}</p>
              </div>
            )}
            <div>
              <p className="text-sm text-muted-foreground">토큰 잔액</p>
              <p className="font-medium" data-testid="text-token-balance">{user?.tokenBalance?.toLocaleString() || 0} 코인</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
