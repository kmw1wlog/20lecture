import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  User, 
  Edit2, 
  TrendingUp, 
  BookOpen, 
  Users, 
  MessageSquare, 
  Star,
  Target,
  Rocket,
  ExternalLink,
  Instagram,
  Youtube,
  Link as LinkIcon,
  Award,
  Zap
} from "lucide-react";
import { Link } from "wouter";

const mockProfile = {
  userId: "user1",
  userName: "예비창업가",
  userAvatar: null,
  headline: "20살 예비 스타트업 창업가",
  bio: "AI 스타트업을 준비하고 있는 대학생입니다. 주식 단타와 코딩도 공부중이에요. 같이 성장할 동료를 찾고 있습니다!",
  interests: ["스타트업창업", "주식단타", "코딩/개발"],
  skills: ["기획", "Python", "데이터분석"],
  goals: ["첫 스타트업 런칭", "월 100만원 부수입", "개발 스킬 향상"],
  achievements: ["주식 첫 수익 100만원 달성", "스타트업 팀 합류"],
  portfolioUrl: "https://example.com",
  instagramUrl: "https://instagram.com",
  youtubeUrl: null,
  progressLevel: 4,
  totalLectures: 23,
  joinedTeams: 2,
  postsWritten: 8,
};

const levelInfo = [
  { level: 1, name: "새싹", minPoints: 0, color: "bg-green-400" },
  { level: 2, name: "초보", minPoints: 10, color: "bg-green-500" },
  { level: 3, name: "성장중", minPoints: 30, color: "bg-blue-500" },
  { level: 4, name: "열정가", minPoints: 60, color: "bg-purple-500" },
  { level: 5, name: "실력파", minPoints: 100, color: "bg-orange-500" },
  { level: 6, name: "전문가", minPoints: 150, color: "bg-orange-600" },
  { level: 7, name: "마스터", minPoints: 200, color: "bg-red-500" },
  { level: 8, name: "레전드", minPoints: 300, color: "bg-red-600" },
  { level: 9, name: "챔피언", minPoints: 500, color: "bg-yellow-500" },
  { level: 10, name: "억만장자", minPoints: 1000, color: "bg-gradient-to-r from-orange-500 to-yellow-500" },
];

function StatCard({ icon: Icon, value, label, color, testId }: { icon: React.ElementType; value: number; label: string; color: string; testId: string }) {
  return (
    <div className="flex items-center gap-3 p-4 rounded-xl bg-card border" data-testid={testId}>
      <div className={`w-10 h-10 rounded-lg ${color} flex items-center justify-center`}>
        <Icon className="w-5 h-5 text-white" />
      </div>
      <div>
        <div className="font-heading font-bold text-xl" data-testid={`${testId}-value`}>{value}</div>
        <div className="text-sm text-muted-foreground">{label}</div>
      </div>
    </div>
  );
}

function LevelProgress({ level, totalPoints }: { level: number; totalPoints: number }) {
  const currentLevel = levelInfo[level - 1] || levelInfo[0];
  const nextLevel = levelInfo[level] || levelInfo[levelInfo.length - 1];
  const progressToNext = level >= 10 ? 100 : ((totalPoints - currentLevel.minPoints) / (nextLevel.minPoints - currentLevel.minPoints)) * 100;

  return (
    <Card className="p-6 border-2 border-orange-500/20 bg-gradient-to-br from-orange-500/5 to-yellow-500/5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className={`w-14 h-14 rounded-xl ${currentLevel.color} flex items-center justify-center shadow-lg`}>
            <Star className="w-7 h-7 text-white" />
          </div>
          <div>
            <div className="font-heading font-bold text-lg">레벨 {level}</div>
            <div className="text-orange-500 font-medium">{currentLevel.name}</div>
          </div>
        </div>
        <div className="text-right">
          <div className="text-sm text-muted-foreground">다음 레벨까지</div>
          <div className="font-medium">
            {level >= 10 ? "MAX" : `${nextLevel.minPoints - totalPoints}점`}
          </div>
        </div>
      </div>
      <Progress value={progressToNext} className="h-3" />
      <div className="flex justify-between mt-2 text-xs text-muted-foreground">
        <span>{currentLevel.name} (Lv.{level})</span>
        {level < 10 && <span>{nextLevel.name} (Lv.{level + 1})</span>}
      </div>
    </Card>
  );
}

export default function Profile() {
  const { user, isLoading } = useAuth();

  const profile = mockProfile;
  const totalPoints = profile.totalLectures * 2 + profile.joinedTeams * 10 + profile.postsWritten * 3;

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <Card className="p-8 animate-pulse">
            <div className="flex gap-6">
              <div className="w-24 h-24 rounded-full bg-muted" />
              <div className="flex-1 space-y-3">
                <div className="h-6 bg-muted rounded w-1/3" />
                <div className="h-4 bg-muted rounded w-1/2" />
                <div className="h-20 bg-muted rounded" />
              </div>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto space-y-6">
        <Card className="p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row gap-6">
            <div className="flex-shrink-0">
              <Avatar className="w-24 h-24 border-4 border-orange-500/20">
                <AvatarImage src={user?.profileImageUrl || profile.userAvatar || undefined} />
                <AvatarFallback className="text-2xl bg-gradient-to-br from-orange-500 to-yellow-500 text-white">
                  {(user?.username || profile.userName)?.[0]?.toUpperCase() || <User />}
                </AvatarFallback>
              </Avatar>
            </div>
            
            <div className="flex-1 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div>
                  <h1 className="font-heading text-2xl font-bold" data-testid="text-username">
                    {user?.username || profile.userName}
                  </h1>
                  <p className="text-orange-500 font-medium">{profile.headline}</p>
                </div>
                <Button variant="outline" size="sm" className="gap-2" data-testid="button-edit-profile">
                  <Edit2 className="w-4 h-4" />
                  프로필 수정
                </Button>
              </div>
              
              <p className="text-muted-foreground">{profile.bio}</p>
              
              <div className="flex flex-wrap gap-2">
                {profile.interests?.map((interest) => (
                  <Badge 
                    key={interest} 
                    variant="secondary"
                    className="border border-orange-500/30 bg-orange-500/10 text-orange-600 dark:text-orange-400"
                  >
                    {interest}
                  </Badge>
                ))}
              </div>
              
              <div className="flex flex-wrap gap-3">
                {profile.portfolioUrl && (
                  <a href={profile.portfolioUrl} target="_blank" rel="noopener noreferrer">
                    <Button variant="ghost" size="sm" className="gap-2">
                      <LinkIcon className="w-4 h-4" />
                      포트폴리오
                    </Button>
                  </a>
                )}
                {profile.instagramUrl && (
                  <a href={profile.instagramUrl} target="_blank" rel="noopener noreferrer">
                    <Button variant="ghost" size="sm" className="gap-2">
                      <Instagram className="w-4 h-4" />
                      Instagram
                    </Button>
                  </a>
                )}
                {profile.youtubeUrl && (
                  <a href={profile.youtubeUrl} target="_blank" rel="noopener noreferrer">
                    <Button variant="ghost" size="sm" className="gap-2">
                      <Youtube className="w-4 h-4" />
                      YouTube
                    </Button>
                  </a>
                )}
              </div>
            </div>
          </div>
        </Card>

        <LevelProgress level={profile.progressLevel} totalPoints={totalPoints} />

        <div className="grid sm:grid-cols-3 gap-4">
          <StatCard 
            icon={BookOpen} 
            value={profile.totalLectures} 
            label="수강한 강의" 
            color="bg-gradient-to-br from-blue-500 to-blue-600"
            testId="stat-lectures"
          />
          <StatCard 
            icon={Users} 
            value={profile.joinedTeams} 
            label="참여 중인 팀" 
            color="bg-gradient-to-br from-purple-500 to-purple-600"
            testId="stat-teams"
          />
          <StatCard 
            icon={MessageSquare} 
            value={profile.postsWritten} 
            label="작성한 글" 
            color="bg-gradient-to-br from-orange-500 to-yellow-500"
            testId="stat-posts"
          />
        </div>

        <Tabs defaultValue="skills" className="w-full">
          <TabsList className="w-full justify-start">
            <TabsTrigger value="skills" className="gap-2" data-testid="tab-skills">
              <Zap className="w-4 h-4" />
              스킬
            </TabsTrigger>
            <TabsTrigger value="goals" className="gap-2" data-testid="tab-goals">
              <Target className="w-4 h-4" />
              목표
            </TabsTrigger>
            <TabsTrigger value="achievements" className="gap-2" data-testid="tab-achievements">
              <Award className="w-4 h-4" />
              성과
            </TabsTrigger>
          </TabsList>

          <TabsContent value="skills" className="mt-6">
            <Card className="p-6">
              <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
                <Zap className="w-5 h-5 text-orange-500" />
                보유 스킬
              </h3>
              <div className="flex flex-wrap gap-2">
                {profile.skills?.length ? (
                  profile.skills.map((skill) => (
                    <Badge key={skill} variant="outline" className="px-3 py-1.5">
                      {skill}
                    </Badge>
                  ))
                ) : (
                  <p className="text-muted-foreground">아직 등록된 스킬이 없습니다.</p>
                )}
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="goals" className="mt-6">
            <Card className="p-6">
              <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
                <Target className="w-5 h-5 text-orange-500" />
                내 목표
              </h3>
              <div className="space-y-3">
                {profile.goals?.length ? (
                  profile.goals.map((goal, i) => (
                    <div key={i} className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                      <div className="w-8 h-8 rounded-full bg-orange-500/20 flex items-center justify-center">
                        <Rocket className="w-4 h-4 text-orange-500" />
                      </div>
                      <span>{goal}</span>
                    </div>
                  ))
                ) : (
                  <p className="text-muted-foreground">아직 등록된 목표가 없습니다.</p>
                )}
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="achievements" className="mt-6">
            <Card className="p-6">
              <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
                <Award className="w-5 h-5 text-orange-500" />
                성과 & 자랑
              </h3>
              <div className="space-y-3">
                {profile.achievements?.length ? (
                  profile.achievements.map((achievement, i) => (
                    <div key={i} className="flex items-center gap-3 p-3 rounded-lg bg-gradient-to-r from-yellow-500/10 to-orange-500/10 border border-yellow-500/20">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-yellow-500 to-orange-500 flex items-center justify-center">
                        <Star className="w-4 h-4 text-white" />
                      </div>
                      <span className="font-medium">{achievement}</span>
                    </div>
                  ))
                ) : (
                  <p className="text-muted-foreground">아직 등록된 성과가 없습니다.</p>
                )}
              </div>
            </Card>
          </TabsContent>
        </Tabs>

        <Card className="p-6 border-2 border-dashed border-orange-500/30 bg-orange-500/5">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-500 to-yellow-500 flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="font-semibold">더 많은 포인트를 얻으세요!</h3>
                <p className="text-sm text-muted-foreground">강의 수강, 팀 활동, 게시글 작성으로 레벨업하세요</p>
              </div>
            </div>
            <div className="flex gap-2">
              <Link href="/home">
                <Button className="gap-2 bg-gradient-to-r from-orange-500 to-yellow-500 hover:from-orange-600 hover:to-yellow-600 text-white border-0" data-testid="button-browse-courses">
                  강의 둘러보기
                </Button>
              </Link>
              <Link href="/teams">
                <Button variant="outline" className="gap-2" data-testid="button-find-team">
                  팀 찾기
                </Button>
              </Link>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
