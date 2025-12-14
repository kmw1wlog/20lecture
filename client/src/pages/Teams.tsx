import { useState } from "react";
import { Users, Plus, Rocket, TrendingUp, Briefcase, Zap, Target, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";

const mockTeams = [
  {
    id: "1",
    title: "같이 AI 스타트업 해볼 사람?",
    description: "ChatGPT API 활용해서 교육 서비스 만들어볼 팀 구해요. 개발자 1명, 기획자 1명 구합니다.",
    leaderName: "스타트업러버",
    leaderAvatar: null,
    category: "스타트업창업",
    skills: ["기획", "개발", "마케팅"],
    maxMembers: 4,
    currentMembers: 2,
    status: "recruiting",
    createdAt: "1일 전",
  },
  {
    id: "2",
    title: "단타 스터디 같이 해요",
    description: "매일 장 마감 후 복기하고, 서로 피드백 주는 스터디입니다. 초보도 환영!",
    leaderName: "주식고수될래",
    leaderAvatar: null,
    category: "주식단타",
    skills: ["주식분석", "차트분석"],
    maxMembers: 6,
    currentMembers: 4,
    status: "recruiting",
    createdAt: "3일 전",
  },
  {
    id: "3",
    title: "쇼츠 크리에이터 팀 모집",
    description: "쇼츠 채널 키워볼 팀입니다. 촬영, 편집, 기획 각자 역할 나눠서 진행해요.",
    leaderName: "쇼츠마스터",
    leaderAvatar: null,
    category: "쇼츠/유튜브",
    skills: ["영상편집", "기획", "촬영"],
    maxMembers: 5,
    currentMembers: 3,
    status: "recruiting",
    createdAt: "2일 전",
  },
  {
    id: "4",
    title: "쿠팡 로켓배송 판매 같이 시작해요",
    description: "소싱부터 등록까지 같이 공부하면서 진행할 분 구해요. 비용은 각자 부담입니다.",
    leaderName: "이커머스도전",
    leaderAvatar: null,
    category: "쿠팡/스마트스토어",
    skills: ["상품소싱", "마케팅"],
    maxMembers: 3,
    currentMembers: 2,
    status: "recruiting",
    createdAt: "5시간 전",
  },
];

const categoryIcons: Record<string, React.ElementType> = {
  "스타트업창업": Rocket,
  "주식단타": TrendingUp,
  "쇼츠/유튜브": Zap,
  "쿠팡/스마트스토어": Target,
  "부업/N잡": Briefcase,
  "코인/가상화폐": TrendingUp,
};

function TeamCard({ team }: { team: typeof mockTeams[0] }) {
  const Icon = categoryIcons[team.category] || Users;
  const memberProgress = (team.currentMembers / team.maxMembers) * 100;

  return (
    <Card className="hover:border-orange-500/30 transition-colors cursor-pointer hover-elevate" data-testid={`team-card-${team.id}`}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-500/20 to-yellow-500/10 flex items-center justify-center border border-orange-500/20">
              <Icon className="w-6 h-6 text-orange-500" />
            </div>
            <div>
              <Badge variant="secondary" className="mb-1">{team.category}</Badge>
              <div className="text-xs text-muted-foreground">{team.createdAt}</div>
            </div>
          </div>
          <Badge 
            variant="secondary" 
            className={team.status === "recruiting" 
              ? "bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/30" 
              : "bg-gray-500/10 text-gray-600 dark:text-gray-400 border-gray-500/30"
            }
          >
            {team.status === "recruiting" ? "모집중" : "마감"}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <h3 className="font-semibold text-lg leading-tight mb-2">{team.title}</h3>
          <p className="text-sm text-muted-foreground line-clamp-2">{team.description}</p>
        </div>

        <div className="flex flex-wrap gap-2">
          {team.skills.map((skill) => (
            <Badge key={skill} variant="outline" className="text-xs">
              {skill}
            </Badge>
          ))}
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">팀원</span>
            <span className="font-medium">{team.currentMembers}/{team.maxMembers}명</span>
          </div>
          <Progress value={memberProgress} className="h-2" />
        </div>

        <div className="flex items-center justify-between pt-2">
          <div className="flex items-center gap-2">
            <Avatar className="w-6 h-6">
              <AvatarImage src={team.leaderAvatar || undefined} />
              <AvatarFallback>
                <User className="w-3 h-3" />
              </AvatarFallback>
            </Avatar>
            <span className="text-sm text-muted-foreground">{team.leaderName}</span>
          </div>
          <Button size="sm" className="bg-gradient-to-r from-orange-500 to-yellow-500 hover:from-orange-600 hover:to-yellow-600 text-white border-0" data-testid={`button-join-team-${team.id}`}>
            신청하기
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export default function Teams() {
  const [filter, setFilter] = useState("all");

  const categories = ["all", "스타트업창업", "주식단타", "쇼츠/유튜브", "쿠팡/스마트스토어"];

  const filteredTeams = filter === "all" 
    ? mockTeams 
    : mockTeams.filter(t => t.category === filter);

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-5xl mx-auto space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-heading text-3xl font-bold">팀 모집</h1>
            <p className="text-muted-foreground mt-1">"같이 OO 해볼 사람?" 동료를 찾아보세요</p>
          </div>
          <Button className="gap-2 bg-gradient-to-r from-orange-500 to-yellow-500 hover:from-orange-600 hover:to-yellow-600 text-white border-0" data-testid="button-create-team">
            <Plus className="w-4 h-4" />
            팀 만들기
          </Button>
        </div>

        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <Button
              key={cat}
              variant={filter === cat ? "default" : "outline"}
              size="sm"
              onClick={() => setFilter(cat)}
              className={filter === cat ? "bg-gradient-to-r from-orange-500 to-yellow-500 hover:from-orange-600 hover:to-yellow-600 text-white border-0" : ""}
              data-testid={`filter-${cat}`}
            >
              {cat === "all" ? "전체" : cat}
            </Button>
          ))}
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {filteredTeams.map((team) => (
            <TeamCard key={team.id} team={team} />
          ))}
        </div>

        {filteredTeams.length === 0 && (
          <Card className="p-12 text-center">
            <Users className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="font-semibold text-lg mb-2">아직 팀이 없어요</h3>
            <p className="text-muted-foreground mb-4">첫 번째 팀을 만들어보세요!</p>
            <Button className="gap-2 bg-gradient-to-r from-orange-500 to-yellow-500 hover:from-orange-600 hover:to-yellow-600 text-white border-0">
              <Plus className="w-4 h-4" />
              팀 만들기
            </Button>
          </Card>
        )}
      </div>
    </div>
  );
}
