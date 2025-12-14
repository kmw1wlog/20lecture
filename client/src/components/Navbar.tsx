import { Link, useLocation } from "wouter";
import { GraduationCap, Menu, X, BookOpen, Video, LayoutDashboard, Coins, User, LogOut, Loader2, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TokenDisplay } from "./TokenIcon";
import { ThemeToggle } from "./ThemeToggle";
import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { TokenPurchaseModal } from "./TokenPurchaseModal";
import { AuthModal } from "./AuthModal";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

const navLinks = [
  { href: "/home", label: "100원 강의", icon: BookOpen },
  { href: "/community", label: "커뮤니티", icon: Video },
  { href: "/teams", label: "팀 모집", icon: LayoutDashboard },
  { href: "/my-learning", label: "내 학습", icon: BookOpen, requiresAuth: true },
];

export function Navbar() {
  const [location, setLocation] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [tokenModalOpen, setTokenModalOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const { user, isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('login') === 'true' && !isAuthenticated && !isLoading) {
      setAuthModalOpen(true);
      params.delete('login');
      const newUrl = window.location.pathname + (params.toString() ? '?' + params.toString() : '');
      window.history.replaceState({}, '', newUrl);
    }
  }, [isAuthenticated, isLoading]);

  const tokenBalance = user?.tokenBalance ?? 0;

  const logoutMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/auth/logout");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast({
        title: "로그아웃 완료",
        description: "안녕히 가세요!",
      });
    },
    onError: () => {
      toast({
        title: "로그아웃 실패",
        description: "다시 시도해주세요",
        variant: "destructive",
      });
    },
  });

  const handleLogout = () => {
    logoutMutation.mutate();
  };

  const displayName = user?.firstName 
    ? `${user.firstName}${user.lastName ? ' ' + user.lastName : ''}` 
    : user?.email?.split('@')[0] || 'User';

  const filteredNavLinks = navLinks.filter(link => 
    !link.requiresAuth || isAuthenticated
  );

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2 flex-shrink-0">
            <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center">
              <GraduationCap className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="font-heading font-semibold text-xl hidden sm:block">MLecture</span>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {filteredNavLinks.map((link) => {
              const isActive = location === link.href;
              return (
                <Link key={link.href} href={link.href}>
                  <Button
                    variant={isActive ? "secondary" : "ghost"}
                    className="gap-2"
                    data-testid={`nav-link-${link.href.replace("/", "") || "home"}`}
                  >
                    <link.icon className="w-4 h-4" />
                    {link.label}
                  </Button>
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            {isAuthenticated && (
              <Dialog open={tokenModalOpen} onOpenChange={setTokenModalOpen}>
                <DialogTrigger asChild>
                  <Button
                    variant="outline"
                    className="gap-2 rounded-full px-4"
                    data-testid="button-token-balance"
                  >
                    <TokenDisplay amount={tokenBalance} size="sm" />
                    <Coins className="w-4 h-4 text-muted-foreground" />
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-lg" aria-describedby={undefined}>
                  <DialogHeader>
                    <DialogTitle className="font-heading text-xl">코인 충전</DialogTitle>
                  </DialogHeader>
                  <TokenPurchaseModal onClose={() => setTokenModalOpen(false)} />
                </DialogContent>
              </Dialog>
            )}

            <ThemeToggle />

            {isLoading ? (
              <Button variant="ghost" disabled>
                <div className="w-4 h-4 border-2 border-muted-foreground border-t-transparent rounded-full animate-spin" />
              </Button>
            ) : isAuthenticated ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="gap-2 px-2" data-testid="button-user-menu">
                    <Avatar className="w-8 h-8">
                      <AvatarImage src={user?.profileImageUrl || undefined} className="object-cover" />
                      <AvatarFallback>
                        <User className="w-4 h-4" />
                      </AvatarFallback>
                    </Avatar>
                    <span className="hidden sm:block max-w-24 truncate">{displayName}</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuItem asChild>
                    <Link href="/my-learning" className="flex items-center gap-2 cursor-pointer">
                      <Video className="w-4 h-4" />
                      내 강의실
                    </Link>
                  </DropdownMenuItem>
                  {user?.isCreator && (
                    <DropdownMenuItem asChild>
                      <Link href="/creator" className="flex items-center gap-2 cursor-pointer">
                        <LayoutDashboard className="w-4 h-4" />
                        크리에이터 대시보드
                      </Link>
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link href="/account" className="flex items-center gap-2 cursor-pointer" data-testid="link-account-settings">
                      <Settings className="w-4 h-4" />
                      계정 설정
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={handleLogout} className="cursor-pointer text-destructive">
                    <LogOut className="w-4 h-4 mr-2" />
                    로그아웃
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button variant="default" onClick={() => setAuthModalOpen(true)} data-testid="button-login">
                로그인
              </Button>
            )}

            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              data-testid="button-mobile-menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </Button>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav className="md:hidden py-4 border-t">
            <div className="flex flex-col gap-1">
              {filteredNavLinks.map((link) => {
                const isActive = location === link.href;
                return (
                  <Link key={link.href} href={link.href}>
                    <Button
                      variant={isActive ? "secondary" : "ghost"}
                      className="w-full justify-start gap-2"
                      onClick={() => setMobileMenuOpen(false)}
                      data-testid={`mobile-nav-link-${link.href.replace("/", "") || "home"}`}
                    >
                      <link.icon className="w-4 h-4" />
                      {link.label}
                    </Button>
                  </Link>
                );
              })}
            </div>
          </nav>
        )}
      </div>

      <AuthModal open={authModalOpen} onOpenChange={setAuthModalOpen} />
    </header>
  );
}
