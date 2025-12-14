import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Loader2, Mail, User, Lock, Eye, EyeOff } from "lucide-react";
import { SiGoogle } from "react-icons/si";

const loginSchema = z.object({
  username: z.string().min(1, "아이디를 입력해주세요"),
  password: z.string().min(1, "비밀번호를 입력해주세요"),
});

const signupSchema = z.object({
  email: z.string().email("올바른 이메일 형식이 아닙니다"),
  username: z.string().min(3, "아이디는 3자 이상이어야 합니다").max(20, "아이디는 20자 이하여야 합니다"),
  password: z.string().min(6, "비밀번호는 6자 이상이어야 합니다"),
  confirmPassword: z.string().min(1, "비밀번호 확인을 입력해주세요"),
}).refine((data) => data.password === data.confirmPassword, {
  message: "비밀번호가 일치하지 않습니다",
  path: ["confirmPassword"],
});

type LoginFormValues = z.infer<typeof loginSchema>;
type SignupFormValues = z.infer<typeof signupSchema>;

interface AuthModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AuthModal({ open, onOpenChange }: AuthModalProps) {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const { toast } = useToast();

  const loginForm = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: "",
      password: "",
    },
  });

  const signupForm = useForm<SignupFormValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      email: "",
      username: "",
      password: "",
      confirmPassword: "",
    },
  });

  const loginMutation = useMutation({
    mutationFn: async (data: LoginFormValues) => {
      const response = await apiRequest("POST", "/api/auth/login", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast({
        title: "로그인 성공",
        description: "환영합니다!",
      });
      onOpenChange(false);
      loginForm.reset();
    },
    onError: (error: any) => {
      toast({
        title: "로그인 실패",
        description: error.message || "아이디 또는 비밀번호를 확인해주세요",
        variant: "destructive",
      });
    },
  });

  const signupMutation = useMutation({
    mutationFn: async (data: SignupFormValues) => {
      const { confirmPassword, ...signupData } = data;
      const response = await apiRequest("POST", "/api/auth/signup", signupData);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast({
        title: "회원가입 성공",
        description: "환영합니다! 자동으로 로그인되었습니다.",
      });
      onOpenChange(false);
      signupForm.reset();
    },
    onError: (error: any) => {
      toast({
        title: "회원가입 실패",
        description: error.message || "회원가입에 실패했습니다",
        variant: "destructive",
      });
    },
  });

  const handleLoginSubmit = (data: LoginFormValues) => {
    loginMutation.mutate(data);
  };

  const handleSignupSubmit = (data: SignupFormValues) => {
    signupMutation.mutate(data);
  };

  const handleGoogleLogin = () => {
    window.location.href = "/api/login";
  };

  const switchMode = (newMode: "login" | "signup") => {
    setMode(newMode);
    loginForm.reset();
    signupForm.reset();
    setShowPassword(false);
    setShowConfirmPassword(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md" aria-describedby={undefined}>
        <DialogHeader>
          <DialogTitle className="font-heading text-xl text-center">
            {mode === "login" ? "로그인" : "회원가입"}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <Button
            variant="outline"
            className="w-full gap-2"
            onClick={handleGoogleLogin}
            data-testid="button-google-login"
          >
            <SiGoogle className="w-4 h-4" />
            Google로 계속하기
          </Button>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background px-2 text-muted-foreground">또는</span>
            </div>
          </div>

          {mode === "login" ? (
            <Form {...loginForm}>
              <form onSubmit={loginForm.handleSubmit(handleLoginSubmit)} className="space-y-4">
                <FormField
                  control={loginForm.control}
                  name="username"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>아이디</FormLabel>
                      <FormControl>
                        <div className="flex items-center gap-2 border rounded-md px-3 focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2">
                          <User className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                          <Input
                            {...field}
                            placeholder="아이디를 입력하세요"
                            className="border-0 p-0 h-9 focus-visible:ring-0 focus-visible:ring-offset-0"
                            data-testid="input-login-username"
                          />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={loginForm.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>비밀번호</FormLabel>
                      <FormControl>
                        <div className="flex items-center gap-2 border rounded-md px-3 focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2">
                          <Lock className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                          <Input
                            {...field}
                            type={showPassword ? "text" : "password"}
                            placeholder="비밀번호를 입력하세요"
                            className="border-0 p-0 h-9 focus-visible:ring-0 focus-visible:ring-offset-0"
                            data-testid="input-login-password"
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 flex-shrink-0"
                            onClick={() => setShowPassword(!showPassword)}
                            data-testid="button-toggle-password"
                          >
                            {showPassword ? (
                              <EyeOff className="w-4 h-4 text-muted-foreground" />
                            ) : (
                              <Eye className="w-4 h-4 text-muted-foreground" />
                            )}
                          </Button>
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button
                  type="submit"
                  className="w-full"
                  disabled={loginMutation.isPending}
                  data-testid="button-submit-login"
                >
                  {loginMutation.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    "로그인"
                  )}
                </Button>
              </form>
            </Form>
          ) : (
            <Form {...signupForm}>
              <form onSubmit={signupForm.handleSubmit(handleSignupSubmit)} className="space-y-4">
                <FormField
                  control={signupForm.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>이메일</FormLabel>
                      <FormControl>
                        <div className="flex items-center gap-2 border rounded-md px-3 focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2">
                          <Mail className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                          <Input
                            {...field}
                            type="email"
                            placeholder="이메일을 입력하세요"
                            className="border-0 p-0 h-9 focus-visible:ring-0 focus-visible:ring-offset-0"
                            data-testid="input-signup-email"
                          />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={signupForm.control}
                  name="username"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>아이디</FormLabel>
                      <FormControl>
                        <div className="flex items-center gap-2 border rounded-md px-3 focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2">
                          <User className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                          <Input
                            {...field}
                            placeholder="아이디를 입력하세요 (3-20자)"
                            className="border-0 p-0 h-9 focus-visible:ring-0 focus-visible:ring-offset-0"
                            data-testid="input-signup-username"
                          />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={signupForm.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>비밀번호</FormLabel>
                      <FormControl>
                        <div className="flex items-center gap-2 border rounded-md px-3 focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2">
                          <Lock className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                          <Input
                            {...field}
                            type={showPassword ? "text" : "password"}
                            placeholder="비밀번호를 입력하세요 (6자 이상)"
                            className="border-0 p-0 h-9 focus-visible:ring-0 focus-visible:ring-offset-0"
                            data-testid="input-signup-password"
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 flex-shrink-0"
                            onClick={() => setShowPassword(!showPassword)}
                            data-testid="button-toggle-signup-password"
                          >
                            {showPassword ? (
                              <EyeOff className="w-4 h-4 text-muted-foreground" />
                            ) : (
                              <Eye className="w-4 h-4 text-muted-foreground" />
                            )}
                          </Button>
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={signupForm.control}
                  name="confirmPassword"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>비밀번호 확인</FormLabel>
                      <FormControl>
                        <div className="flex items-center gap-2 border rounded-md px-3 focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2">
                          <Lock className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                          <Input
                            {...field}
                            type={showConfirmPassword ? "text" : "password"}
                            placeholder="비밀번호를 다시 입력하세요"
                            className="border-0 p-0 h-9 focus-visible:ring-0 focus-visible:ring-offset-0"
                            data-testid="input-signup-confirm-password"
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 flex-shrink-0"
                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                            data-testid="button-toggle-confirm-password"
                          >
                            {showConfirmPassword ? (
                              <EyeOff className="w-4 h-4 text-muted-foreground" />
                            ) : (
                              <Eye className="w-4 h-4 text-muted-foreground" />
                            )}
                          </Button>
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button
                  type="submit"
                  className="w-full"
                  disabled={signupMutation.isPending}
                  data-testid="button-submit-signup"
                >
                  {signupMutation.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    "회원가입"
                  )}
                </Button>
              </form>
            </Form>
          )}

          <div className="text-center text-sm text-muted-foreground">
            {mode === "login" ? (
              <>
                계정이 없으신가요?{" "}
                <button
                  type="button"
                  className="text-primary hover:underline font-medium"
                  onClick={() => switchMode("signup")}
                  data-testid="link-switch-to-signup"
                >
                  회원가입
                </button>
              </>
            ) : (
              <>
                이미 계정이 있으신가요?{" "}
                <button
                  type="button"
                  className="text-primary hover:underline font-medium"
                  onClick={() => switchMode("login")}
                  data-testid="link-switch-to-login"
                >
                  로그인
                </button>
              </>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
