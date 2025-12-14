import { useState } from "react";
import { Link, useLocation } from "wouter";
import {
  Plus,
  Video,
  BarChart3,
  Users,
  TrendingUp,
  Edit,
  Trash2,
  Eye,
  MoreVertical,
  Upload,
  Clock,
  ChevronRight,
  Loader2,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { TokenDisplay } from "@/components/TokenIcon";
import { mockCourses, mockVideos, formatDuration } from "@/lib/mockData";

const mockCreatorStats = {
  totalEarnings: 1250,
  thisMonthEarnings: 320,
  totalSales: 156,
  thisMonthSales: 42,
  totalViews: 2340,
  subscribers: 89,
};

const mockSalesData = [
  { date: "12/01", sales: 12, earnings: 36 },
  { date: "12/02", sales: 8, earnings: 24 },
  { date: "12/03", sales: 15, earnings: 45 },
  { date: "12/04", sales: 10, earnings: 30 },
  { date: "12/05", sales: 18, earnings: 54 },
  { date: "12/06", sales: 22, earnings: 66 },
  { date: "12/07", sales: 14, earnings: 42 },
];

const myCourses = mockCourses.slice(0, 3);

export default function CreatorDashboard() {
  const [activeTab, setActiveTab] = useState("overview");
  const { user, isLoading, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();

  if (isLoading) {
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
          <p className="text-muted-foreground">
            크리에이터 대시보드를 이용하려면 먼저 로그인해주세요.
          </p>
          <Button onClick={() => setLocation("/home?login=true")} data-testid="button-login-prompt">
            로그인하기
          </Button>
        </Card>
      </div>
    );
  }

  if (!user?.isCreator) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="p-8 max-w-md text-center space-y-4">
          <h2 className="font-heading text-xl font-semibold">크리에이터 등록이 필요합니다</h2>
          <p className="text-muted-foreground">
            강의를 만들고 수익을 창출하려면 크리에이터로 등록해주세요.
          </p>
          <Button onClick={() => setLocation("/account")} data-testid="button-register-creator">
            크리에이터 등록하기
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8">
      <div className="container mx-auto px-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="font-heading text-2xl sm:text-3xl font-bold mb-1">크리에이터 대시보드</h1>
            <p className="text-muted-foreground">강의를 관리하고 수익을 확인하세요</p>
          </div>
          <Link href="/editor">
            <Button className="gap-2" data-testid="button-new-video">
              <Plus className="w-4 h-4" />
              새 영상 만들기
            </Button>
          </Link>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full max-w-md grid-cols-3">
            <TabsTrigger value="overview" data-testid="tab-overview">개요</TabsTrigger>
            <TabsTrigger value="courses" data-testid="tab-courses">강의 관리</TabsTrigger>
            <TabsTrigger value="analytics" data-testid="tab-analytics">통계</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card className="p-6 fabric-texture bg-primary/5">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">이번 달 수익</p>
                    <TokenDisplay amount={mockCreatorStats.thisMonthEarnings} size="lg" />
                  </div>
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <TrendingUp className="w-5 h-5 text-primary" />
                  </div>
                </div>
                <div className="mt-3 flex items-center gap-1 text-sm text-green-600 dark:text-green-400">
                  <TrendingUp className="w-4 h-4" />
                  <span>+23% 지난달 대비</span>
                </div>
              </Card>

              <Card className="p-6">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">총 수익</p>
                    <TokenDisplay amount={mockCreatorStats.totalEarnings} size="lg" />
                  </div>
                  <div className="w-10 h-10 rounded-lg bg-accent flex items-center justify-center">
                    <BarChart3 className="w-5 h-5 text-muted-foreground" />
                  </div>
                </div>
              </Card>

              <Card className="p-6">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">영상 판매</p>
                    <div className="text-2xl font-heading font-bold">
                      {mockCreatorStats.thisMonthSales}
                      <span className="text-base font-normal text-muted-foreground ml-1">
                        /{mockCreatorStats.totalSales}
                      </span>
                    </div>
                  </div>
                  <div className="w-10 h-10 rounded-lg bg-accent flex items-center justify-center">
                    <Video className="w-5 h-5 text-muted-foreground" />
                  </div>
                </div>
              </Card>

              <Card className="p-6">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">구독자</p>
                    <div className="text-2xl font-heading font-bold">{mockCreatorStats.subscribers}</div>
                  </div>
                  <div className="w-10 h-10 rounded-lg bg-accent flex items-center justify-center">
                    <Users className="w-5 h-5 text-muted-foreground" />
                  </div>
                </div>
              </Card>
            </div>

            <div className="grid lg:grid-cols-2 gap-6">
              <Card className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="font-heading font-semibold">판매 현황</h3>
                  <Button variant="ghost" size="sm">자세히 보기</Button>
                </div>
                <div className="h-48 flex items-end gap-2">
                  {mockSalesData.map((d, i) => {
                    const maxSales = Math.max(...mockSalesData.map((x) => x.sales));
                    const height = (d.sales / maxSales) * 100;
                    return (
                      <div key={i} className="flex-1 flex flex-col items-center gap-1">
                        <div
                          className="w-full bg-primary/80 rounded-t transition-all hover:bg-primary"
                          style={{ height: `${height}%` }}
                        />
                        <span className="text-xs text-muted-foreground">{d.date}</span>
                      </div>
                    );
                  })}
                </div>
              </Card>

              <Card className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="font-heading font-semibold">인기 영상</h3>
                  <Button variant="ghost" size="sm">전체보기</Button>
                </div>
                <div className="space-y-4">
                  {mockVideos["course-1"]?.slice(0, 4).map((video, index) => (
                    <div key={video.id} className="flex items-center gap-3">
                      <div className="text-lg font-bold text-muted-foreground w-6">{index + 1}</div>
                      <div className="w-16 h-9 rounded bg-muted overflow-hidden flex-shrink-0">
                        <img
                          src={video.thumbnailUrl || ""}
                          alt={video.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-sm truncate">{video.title}</div>
                        <div className="text-xs text-muted-foreground">{Math.floor(Math.random() * 100) + 20}회 판매</div>
                      </div>
                      <TokenDisplay amount={video.tokenPrice * (Math.floor(Math.random() * 50) + 10)} size="sm" />
                    </div>
                  ))}
                </div>
              </Card>
            </div>

            <Card className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-heading font-semibold">내 강의</h3>
                <Link href="/editor">
                  <Button size="sm" variant="outline" className="gap-2">
                    <Plus className="w-4 h-4" />
                    새 강의
                  </Button>
                </Link>
              </div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {myCourses.map((course) => {
                  const videos = mockVideos[course.id] || [];
                  return (
                    <Card key={course.id} className="overflow-hidden hover-elevate" data-testid={`my-course-${course.id}`}>
                      <div className="aspect-video bg-muted overflow-hidden">
                        <img
                          src={course.thumbnailUrl || ""}
                          alt={course.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="p-4 space-y-2">
                        <h4 className="font-medium line-clamp-1">{course.title}</h4>
                        <div className="flex items-center gap-3 text-sm text-muted-foreground">
                          <span>{videos.length}개 영상</span>
                          <span>{Math.floor(Math.random() * 500) + 100}회 판매</span>
                        </div>
                        <div className="flex items-center justify-between pt-2">
                          <TokenDisplay amount={Math.floor(Math.random() * 500) + 100} size="sm" />
                          <Button size="sm" variant="ghost" className="gap-1">
                            관리 <ChevronRight className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </Card>
                  );
                })}
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="courses" className="space-y-6">
            <Card>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>강의</TableHead>
                    <TableHead className="hidden sm:table-cell">영상 수</TableHead>
                    <TableHead className="hidden md:table-cell">판매량</TableHead>
                    <TableHead>수익</TableHead>
                    <TableHead className="w-12"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {myCourses.map((course) => {
                    const videos = mockVideos[course.id] || [];
                    const sales = Math.floor(Math.random() * 200) + 50;
                    const earnings = sales * 3;
                    
                    return (
                      <TableRow key={course.id} data-testid={`course-row-${course.id}`}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <div className="w-16 h-9 rounded bg-muted overflow-hidden flex-shrink-0 hidden sm:block">
                              <img
                                src={course.thumbnailUrl || ""}
                                alt={course.title}
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <div>
                              <div className="font-medium">{course.title}</div>
                              <div className="text-sm text-muted-foreground sm:hidden">
                                {videos.length}개 영상
                              </div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="hidden sm:table-cell">{videos.length}개</TableCell>
                        <TableCell className="hidden md:table-cell">{sales}회</TableCell>
                        <TableCell>
                          <TokenDisplay amount={earnings} size="sm" />
                        </TableCell>
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" data-testid={`button-course-menu-${course.id}`}>
                                <MoreVertical className="w-4 h-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem>
                                <Eye className="w-4 h-4 mr-2" />
                                보기
                              </DropdownMenuItem>
                              <DropdownMenuItem>
                                <Edit className="w-4 h-4 mr-2" />
                                수정
                              </DropdownMenuItem>
                              <DropdownMenuItem>
                                <Upload className="w-4 h-4 mr-2" />
                                영상 추가
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem className="text-destructive">
                                <Trash2 className="w-4 h-4 mr-2" />
                                삭제
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </Card>

            <Card className="p-8 border-dashed border-2 text-center">
              <Upload className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="font-heading font-semibold text-lg mb-2">새 강의 만들기</h3>
              <p className="text-muted-foreground mb-6 max-w-sm mx-auto">
                새로운 강의를 만들고 영상을 업로드하여 수익을 창출하세요
              </p>
              <Link href="/editor">
                <Button className="gap-2">
                  <Plus className="w-4 h-4" />
                  강의 만들기
                </Button>
              </Link>
            </Card>
          </TabsContent>

          <TabsContent value="analytics" className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <Card className="p-6">
                <h3 className="font-heading font-semibold mb-6">월별 수익</h3>
                <div className="h-64 flex items-end gap-3">
                  {["1월", "2월", "3월", "4월", "5월", "6월"].map((month, i) => {
                    const earnings = [180, 220, 280, 350, 420, 520][i];
                    const maxEarnings = 520;
                    const height = (earnings / maxEarnings) * 100;
                    return (
                      <div key={month} className="flex-1 flex flex-col items-center gap-2">
                        <div className="text-sm font-medium">
                          <TokenDisplay amount={earnings} size="sm" />
                        </div>
                        <div
                          className="w-full bg-primary/80 rounded-t transition-all hover:bg-primary"
                          style={{ height: `${height}%`, minHeight: "20px" }}
                        />
                        <span className="text-sm text-muted-foreground">{month}</span>
                      </div>
                    );
                  })}
                </div>
              </Card>

              <Card className="p-6">
                <h3 className="font-heading font-semibold mb-6">카테고리별 판매</h3>
                <div className="space-y-4">
                  {[
                    { name: "React 기초", percent: 45 },
                    { name: "JSX 문법", percent: 30 },
                    { name: "Hooks", percent: 15 },
                    { name: "기타", percent: 10 },
                  ].map((item) => (
                    <div key={item.name} className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span>{item.name}</span>
                        <span className="font-medium">{item.percent}%</span>
                      </div>
                      <div className="h-2 bg-muted rounded-full overflow-hidden">
                        <div
                          className="h-full bg-primary rounded-full"
                          style={{ width: `${item.percent}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </div>

            <Card className="p-6">
              <h3 className="font-heading font-semibold mb-6">영상별 성과</h3>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>영상</TableHead>
                    <TableHead>조회수</TableHead>
                    <TableHead>판매량</TableHead>
                    <TableHead>수익</TableHead>
                    <TableHead>전환율</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {mockVideos["course-1"]?.slice(0, 5).map((video) => {
                    const views = Math.floor(Math.random() * 1000) + 100;
                    const sales = Math.floor(Math.random() * 50) + 10;
                    const conversion = ((sales / views) * 100).toFixed(1);
                    
                    return (
                      <TableRow key={video.id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-7 rounded bg-muted overflow-hidden flex-shrink-0">
                              <img
                                src={video.thumbnailUrl || ""}
                                alt={video.title}
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <span className="line-clamp-1">{video.title}</span>
                          </div>
                        </TableCell>
                        <TableCell>{views}</TableCell>
                        <TableCell>{sales}</TableCell>
                        <TableCell>
                          <TokenDisplay amount={sales * video.tokenPrice} size="sm" />
                        </TableCell>
                        <TableCell>
                          <Badge variant={parseFloat(conversion) > 5 ? "default" : "secondary"}>
                            {conversion}%
                          </Badge>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
