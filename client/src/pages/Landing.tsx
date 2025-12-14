import { useEffect, useRef } from "react";
import { Rocket, TrendingUp, Users, Zap, ArrowRight, Star, Target, Coins, MessageSquare, Briefcase } from "lucide-react";
import { Link } from "wouter";
import { motion, useInView, useMotionValue, useTransform, animate } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

function AnimatedCounter({ value, suffix = "", prefix = "" }: { value: number; suffix?: string; prefix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });
  const motionValue = useMotionValue(0);
  const rounded = useTransform(motionValue, (v) => Math.round(v).toLocaleString());

  useEffect(() => {
    if (isInView) {
      animate(motionValue, value, { duration: 2, ease: "easeOut" });
    }
  }, [isInView, value, motionValue]);

  return (
    <span ref={ref} className="tabular-nums">
      {prefix}
      <motion.span>{rounded}</motion.span>
      {suffix}
    </span>
  );
}

function FloatingBackground() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      <div className="absolute inset-0 bg-gradient-to-b from-background via-background/95 to-background z-10" />
      
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-orange-500/20 rounded-full blur-3xl opacity-40" />
      <div className="absolute top-1/3 right-1/4 w-80 h-80 bg-yellow-500/20 rounded-full blur-3xl opacity-30" />
      <div className="absolute bottom-1/4 left-1/3 w-72 h-72 bg-red-500/15 rounded-full blur-3xl opacity-30" />
    </div>
  );
}

function StatCard({ 
  icon: Icon, 
  value, 
  suffix, 
  prefix,
  label, 
  delay,
  highlight 
}: { 
  icon: React.ElementType; 
  value: number;
  suffix?: string;
  prefix?: string;
  label: string; 
  delay: number;
  highlight?: boolean;
}) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-50px" });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 30 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, delay }}
    >
      <Card className={`relative p-6 text-center overflow-visible ${highlight ? 'border-2 border-orange-500/50 bg-orange-500/5' : 'border-2 border-primary/20 bg-card/80'} backdrop-blur-sm`}>
        <div className="absolute -inset-0.5 bg-gradient-to-r from-orange-500/20 via-yellow-500/20 to-orange-500/20 rounded-xl blur-lg opacity-50 -z-10" />
        
        <div className={`w-14 h-14 rounded-2xl ${highlight ? 'bg-gradient-to-br from-orange-500/30 to-yellow-500/20 border-orange-500/40' : 'bg-gradient-to-br from-primary/20 to-primary/5 border-primary/30'} border flex items-center justify-center mx-auto mb-4`}>
          <Icon className={`w-7 h-7 ${highlight ? 'text-orange-500' : 'text-primary'}`} />
        </div>
        
        <div className="font-heading text-3xl sm:text-4xl font-bold text-foreground mb-1">
          <AnimatedCounter value={value} suffix={suffix} prefix={prefix} />
        </div>
        
        <div className="text-sm text-muted-foreground">{label}</div>
      </Card>
    </motion.div>
  );
}

function FeatureCard({ 
  icon: Icon, 
  title, 
  description, 
  delay,
  accent
}: { 
  icon: React.ElementType; 
  title: string; 
  description: string; 
  delay: number;
  accent?: boolean;
}) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-50px" });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 40 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5, delay }}
    >
      <Card className="group relative p-6 text-center space-y-4 border-2 border-transparent hover:border-orange-500/30 transition-colors duration-300 bg-card/90 backdrop-blur-sm overflow-visible">
        <div className="absolute inset-0 bg-gradient-to-br from-orange-500/5 to-transparent rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        
        <div className={`relative w-14 h-14 rounded-2xl ${accent ? 'bg-gradient-to-br from-orange-500 to-yellow-500' : 'bg-gradient-to-br from-primary to-primary/70'} flex items-center justify-center mx-auto shadow-lg ${accent ? 'shadow-orange-500/25' : 'shadow-primary/25'}`}>
          <Icon className="w-7 h-7 text-white" />
        </div>
        
        <h3 className="relative font-heading font-semibold text-lg">{title}</h3>
        
        <p className="relative text-sm text-muted-foreground leading-relaxed">
          {description}
        </p>
      </Card>
    </motion.div>
  );
}

function CategoryCard({ 
  icon: Icon, 
  name, 
  price, 
  delay 
}: { 
  icon: React.ElementType; 
  name: string; 
  price: string;
  delay: number;
}) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-50px" });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, scale: 0.9 }}
      animate={isInView ? { opacity: 1, scale: 1 } : {}}
      transition={{ duration: 0.4, delay }}
    >
      <Card className="p-4 text-center space-y-2 hover:border-orange-500/40 transition-colors cursor-pointer hover-elevate">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-500/20 to-yellow-500/10 flex items-center justify-center mx-auto border border-orange-500/20">
          <Icon className="w-6 h-6 text-orange-500" />
        </div>
        <div className="font-medium text-sm">{name}</div>
        <Badge variant="secondary" className="text-xs">
          {price}
        </Badge>
      </Card>
    </motion.div>
  );
}

export default function Landing() {
  const heroRef = useRef(null);
  const heroInView = useInView(heroRef, { once: true });

  return (
    <div className="min-h-screen overflow-hidden">
      <section className="relative min-h-[95vh] flex items-center justify-center py-20">
        <FloatingBackground />
        
        <div className="container mx-auto px-4 relative z-20">
          <motion.div 
            ref={heroRef}
            className="max-w-5xl mx-auto text-center space-y-8"
            initial={{ opacity: 0 }}
            animate={heroInView ? { opacity: 1 } : {}}
            transition={{ duration: 0.8 }}
          >
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={heroInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="flex flex-wrap justify-center gap-2"
            >
              <Badge variant="secondary" className="px-4 py-1.5 text-sm border border-orange-500/30 bg-orange-500/10 text-orange-600 dark:text-orange-400">
                <Zap className="w-3.5 h-3.5 mr-2" />
                수능 끝난 겨울방학
              </Badge>
              <Badge variant="secondary" className="px-4 py-1.5 text-sm border border-yellow-500/30 bg-yellow-500/10 text-yellow-600 dark:text-yellow-400">
                <Star className="w-3.5 h-3.5 mr-2" />
                강의 1개 100원대
              </Badge>
            </motion.div>
            
            <motion.h1
              className="font-heading text-4xl sm:text-5xl lg:text-7xl font-bold leading-tight"
              initial={{ opacity: 0, y: 30 }}
              animate={heroInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.7, delay: 0.3 }}
            >
              <span className="text-orange-500">20살 되기 전</span>에<br />
              <span className="bg-gradient-to-r from-orange-500 via-yellow-500 to-orange-500 bg-clip-text text-transparent">
                억만장자
              </span>가 되세요
            </motion.h1>
            
            <motion.p
              className="text-lg sm:text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed"
              initial={{ opacity: 0, y: 30 }}
              animate={heroInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.7, delay: 0.4 }}
            >
              시중 강의 <span className="line-through text-muted-foreground/60">200만~400만원</span> vs 여기는{" "}
              <span className="text-orange-500 font-semibold">100원대</span><br className="hidden sm:block" />
              주식단타, 코인, 스타트업, 쇼츠... 지금 시작하세요.
            </motion.p>

            <motion.div
              className="flex flex-wrap justify-center gap-4 pt-4"
              initial={{ opacity: 0, y: 30 }}
              animate={heroInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.7, delay: 0.5 }}
            >
              <Link href="/home">
                <Button size="lg" className="gap-2 px-8 h-12 text-base bg-gradient-to-r from-orange-500 to-yellow-500 hover:from-orange-600 hover:to-yellow-600 text-white shadow-lg shadow-orange-500/25 border-0" data-testid="button-start-learning">
                  <Rocket className="w-5 h-5" />
                  100원 강의 보러가기
                </Button>
              </Link>
              <Link href="/community">
                <Button variant="outline" size="lg" className="gap-2 px-8 h-12 text-base border-2 border-orange-500/30 hover:bg-orange-500/10" data-testid="button-join-community">
                  <Users className="w-5 h-5" />
                  동료 찾기
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </motion.div>

            <motion.div
              className="pt-8 flex flex-wrap justify-center gap-6 text-sm text-muted-foreground"
              initial={{ opacity: 0 }}
              animate={heroInView ? { opacity: 1 } : {}}
              transition={{ duration: 0.7, delay: 0.7 }}
            >
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-green-500" />
                주식단타 강의 127개
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-blue-500" />
                스타트업 강의 89개
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-purple-500" />
                쇼츠/유튜브 강의 156개
              </div>
            </motion.div>
          </motion.div>
        </div>

        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20">
          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            className="w-6 h-10 rounded-full border-2 border-orange-500/30 flex items-start justify-center p-1"
          >
            <motion.div className="w-1.5 h-2.5 bg-orange-500/50 rounded-full" />
          </motion.div>
        </div>
      </section>

      <section className="py-16 sm:py-20 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-orange-500/5 via-yellow-500/5 to-transparent" />
        
        <div className="container mx-auto px-4 relative">
          <motion.div
            className="text-center mb-12"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <Badge variant="secondary" className="mb-4 border-orange-500/30 bg-orange-500/10 text-orange-600 dark:text-orange-400">
              실시간 현황
            </Badge>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold mb-3">
              지금 이 순간에도 <span className="text-orange-500">성장</span>하는 중
            </h2>
            <p className="text-muted-foreground">성공을 향해 달려가는 10~20대 동료들</p>
          </motion.div>

          <div className="grid sm:grid-cols-4 gap-6 max-w-5xl mx-auto">
            <StatCard 
              icon={Users} 
              value={8472} 
              suffix="명" 
              label="가입한 10~20대" 
              delay={0}
              highlight
            />
            <StatCard 
              icon={TrendingUp} 
              value={1247} 
              suffix="개" 
              label="100원대 강의" 
              delay={0.1} 
            />
            <StatCard 
              icon={Briefcase} 
              value={342} 
              suffix="팀" 
              label="진행중인 프로젝트" 
              delay={0.2} 
            />
            <StatCard 
              icon={MessageSquare} 
              value={15890} 
              suffix="+" 
              label="커뮤니티 게시글" 
              delay={0.3} 
            />
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-20">
        <div className="container mx-auto px-4">
          <motion.div
            className="text-center mb-12"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="font-heading text-2xl sm:text-3xl font-bold mb-3">
              <span className="text-orange-500">100원대</span> 강의 카테고리
            </h2>
            <p className="text-muted-foreground">200만원 강의를 100원에. 필요한 것만 골라 배우세요.</p>
          </motion.div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
            <CategoryCard icon={TrendingUp} name="주식단타" price="100~500원" delay={0} />
            <CategoryCard icon={Coins} name="코인/가상화폐" price="100~300원" delay={0.05} />
            <CategoryCard icon={Rocket} name="스타트업창업" price="100~500원" delay={0.1} />
            <CategoryCard icon={Briefcase} name="부업/N잡" price="100~300원" delay={0.15} />
            <CategoryCard icon={Star} name="쇼츠/유튜브" price="100~400원" delay={0.2} />
            <CategoryCard icon={Target} name="쿠팡/스마트스토어" price="100~500원" delay={0.25} />
            <CategoryCard icon={TrendingUp} name="재테크/투자" price="100~300원" delay={0.3} />
            <CategoryCard icon={Zap} name="코딩/개발" price="100~500원" delay={0.35} />
          </div>

          <motion.div
            className="text-center mt-8"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.4 }}
          >
            <Link href="/home">
              <Button size="lg" className="gap-2 bg-gradient-to-r from-orange-500 to-yellow-500 hover:from-orange-600 hover:to-yellow-600 text-white border-0" data-testid="button-browse-all">
                전체 강의 둘러보기
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      <section className="py-16 sm:py-20">
        <div className="container mx-auto px-4">
          <motion.div
            className="text-center mb-12"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <Badge variant="secondary" className="mb-4 border-orange-500/30 bg-orange-500/10 text-orange-600 dark:text-orange-400">
              승자독식 X, 함께 성장 O
            </Badge>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold mb-3">
              강의 <span className="text-orange-500">'다음'</span>을 제공합니다
            </h2>
            <p className="text-muted-foreground">혼자가 아닌 함께, 동료들과 성장하세요</p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            <FeatureCard
              icon={MessageSquare}
              title="블로그 & 자랑 게시판"
              description="과정을 공유하고, 성과를 자랑하세요. 주변 친구들 모두 잘되고 있는 것처럼. 귀감이 되는 이야기들."
              delay={0}
              accent
            />
            <FeatureCard
              icon={Users}
              title="'같이 해볼 사람?' 팀 모집"
              description="선생-학생이 아닌 동료로. '같이 OO스타트업 해볼 사람?' 가볍게 얘기하고, 팀을 꾸려보세요."
              delay={0.1}
              accent
            />
            <FeatureCard
              icon={Target}
              title="성장 단계 표시"
              description="뭔가 단계적으로 되고 있단 느낌. 강의 수강, 팀 활동, 게시글 작성으로 레벨업하세요."
              delay={0.2}
              accent
            />
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-orange-500/5 via-yellow-500/10 to-orange-500/5" />
        <div className="absolute top-0 right-0 w-96 h-96 bg-orange-500/10 rounded-full blur-3xl opacity-50" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-yellow-500/10 rounded-full blur-3xl opacity-50" />
        
        <div className="container mx-auto px-4 relative">
          <div className="max-w-5xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              className="space-y-6"
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7 }}
            >
              <Badge variant="secondary" className="border-orange-500/30 bg-orange-500/10 text-orange-600 dark:text-orange-400">
                크리에이터로 수익 창출
              </Badge>
              
              <h2 className="font-heading text-3xl sm:text-4xl font-bold leading-tight">
                내 노하우로{" "}
                <span className="text-orange-500">부수입</span>을 만드세요
              </h2>
              
              <p className="text-muted-foreground text-lg leading-relaxed">
                주식단타 3년 경험? 쇼츠 10만 조회수 달성? 
                당신의 노하우를 100원대 강의로 공유하고 수익을 얻으세요.
                중간층 크리에이터도 영상당 직접 수입을 받을 수 있습니다.
              </p>
              
              <div className="space-y-3 pt-2">
                {["영상 1개당 수익 발생", "200만원 강의 대신 100원 강의 수백개 판매", "팔로워 없어도 OK"].map((item, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <div className="w-5 h-5 rounded-full bg-orange-500/20 flex items-center justify-center">
                      <Star className="w-3 h-3 text-orange-500" />
                    </div>
                    <span className="text-sm">{item}</span>
                  </div>
                ))}
              </div>
              
              <div className="flex flex-wrap gap-4 pt-4">
                <Link href="/creator">
                  <Button size="lg" className="shadow-lg shadow-orange-500/20 bg-gradient-to-r from-orange-500 to-yellow-500 hover:from-orange-600 hover:to-yellow-600 text-white border-0" data-testid="button-become-creator">
                    크리에이터 시작하기
                  </Button>
                </Link>
              </div>
            </motion.div>
            
            <motion.div
              className="relative"
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: 0.2 }}
            >
              <div className="absolute -inset-4 bg-gradient-to-r from-orange-500/20 via-yellow-500/20 to-orange-500/20 rounded-2xl blur-xl opacity-60" />
              
              <Card className="relative p-6 space-y-5 border-2 border-orange-500/20 bg-card/95 backdrop-blur-sm">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-500 to-yellow-500 flex items-center justify-center shadow-lg shadow-orange-500/25">
                      <TrendingUp className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <div className="font-heading font-semibold text-lg">이번 달 수익</div>
                      <div className="text-sm text-muted-foreground">강의 847개 판매</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-heading text-2xl font-bold text-orange-500">₩127,400</div>
                    <div className="text-xs text-muted-foreground">100원대 강의로</div>
                  </div>
                </div>
                
                <div className="h-28 bg-gradient-to-br from-orange-500/10 to-yellow-500/5 rounded-xl flex items-end p-3 border border-orange-500/10">
                  <div className="flex gap-1.5 items-end w-full">
                    {[40, 65, 45, 80, 55, 90, 75, 85, 60, 95].map((h, i) => (
                      <motion.div
                        key={i}
                        className="flex-1 bg-gradient-to-t from-orange-500 to-yellow-500 rounded-t"
                        initial={{ height: 0 }}
                        whileInView={{ height: `${h}%` }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.5, delay: i * 0.05 }}
                      />
                    ))}
                  </div>
                </div>
                
                <div className="grid grid-cols-3 gap-3 pt-2">
                  {[
                    { label: "총 판매량", value: "3,847" },
                    { label: "구독자", value: "1,234" },
                    { label: "평점", value: "4.8" },
                  ].map((stat, i) => (
                    <div key={i} className="text-center p-3 bg-orange-500/5 rounded-lg border border-orange-500/10">
                      <div className="font-heading font-semibold">{stat.value}</div>
                      <div className="text-xs text-muted-foreground">{stat.label}</div>
                    </div>
                  ))}
                </div>
              </Card>
            </motion.div>
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-20 bg-gradient-to-b from-background to-orange-500/5">
        <div className="container mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="max-w-3xl mx-auto space-y-6"
          >
            <h2 className="font-heading text-3xl sm:text-4xl font-bold">
              수능 마친 지금,<br />
              <span className="text-orange-500">겨울방학</span>을 어떻게 보낼 건가요?
            </h2>
            <p className="text-lg text-muted-foreground">
              200만원 강의 대신, 100원대 강의로 시작하세요.<br />
              동료들과 함께라면 더 빠르게 성장할 수 있습니다.
            </p>
            <div className="flex flex-wrap justify-center gap-4 pt-4">
              <Link href="/home">
                <Button size="lg" className="gap-2 px-8 h-14 text-lg bg-gradient-to-r from-orange-500 to-yellow-500 hover:from-orange-600 hover:to-yellow-600 text-white shadow-lg shadow-orange-500/25 border-0" data-testid="button-start-now">
                  <Rocket className="w-5 h-5" />
                  지금 시작하기
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      <footer className="py-12 border-t bg-card/50">
        <div className="container mx-auto px-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 to-yellow-500 flex items-center justify-center shadow-lg shadow-orange-500/20">
                <Rocket className="w-5 h-5 text-white" />
              </div>
              <span className="font-heading font-semibold text-lg">100원 강의</span>
            </div>
            <p className="text-sm text-muted-foreground">
              10~20대를 위한 소액 강의 & 커뮤니티 플랫폼
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
