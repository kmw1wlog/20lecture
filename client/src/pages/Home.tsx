import { useState, useEffect } from "react";
import { Search, TrendingUp, Rocket, Briefcase, Zap, Target, Coins, Code, Star, Flame } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { CourseCard, CourseCardSkeleton } from "@/components/CourseCard";
import { categories, type Course } from "@shared/schema";

const iconMap: Record<string, typeof TrendingUp> = {
  TrendingUp,
  Bitcoin: Coins,
  Rocket,
  Briefcase,
  Video: Zap,
  ShoppingCart: Target,
  PiggyBank: TrendingUp,
  Code,
};

type CourseWithScore = Course & { suitabilityScore?: number };

export default function Home() {
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const { data: allCourses = [], isLoading: isLoadingCourses } = useQuery<Course[]>({
    queryKey: ["/api/courses"],
    enabled: !debouncedSearch,
  });

  const { data: searchResults = [], isLoading: isSearching } = useQuery<CourseWithScore[]>({
    queryKey: ["/api/search/vector", { query: debouncedSearch, category: selectedCategory }],
    queryFn: async () => {
      const params = new URLSearchParams();
      params.set("query", debouncedSearch);
      if (selectedCategory) {
        params.set("category", selectedCategory);
      }
      const res = await fetch(`/api/search/vector?${params.toString()}`);
      if (!res.ok) throw new Error("Failed to search courses");
      return res.json();
    },
    enabled: debouncedSearch.length > 0,
  });

  const { data: featuredCourses = [], isLoading: isLoadingFeatured } = useQuery<Course[]>({
    queryKey: ["/api/courses", { featured: true }],
    queryFn: async () => {
      const res = await fetch("/api/courses?featured=true");
      if (!res.ok) throw new Error("Failed to fetch featured courses");
      return res.json();
    },
  });

  const isSearchMode = debouncedSearch.length > 0;
  const filteredCourses: CourseWithScore[] = isSearchMode 
    ? searchResults.filter((c) => (c.suitabilityScore ?? 100) >= 10)
    : (selectedCategory 
        ? allCourses.filter((c) => c.category === selectedCategory) 
        : allCourses);

  return (
    <div className="min-h-screen">
      <section className="py-10 sm:py-16 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-orange-500/10 via-yellow-500/5 to-transparent" />
        <div className="absolute top-0 right-1/4 w-80 h-80 bg-orange-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-1/4 w-60 h-60 bg-yellow-500/10 rounded-full blur-3xl" />
        
        <div className="container mx-auto px-4 relative">
          <div className="max-w-3xl mx-auto text-center space-y-6">
            <div className="flex flex-wrap justify-center gap-2">
              <Badge variant="secondary" className="px-3 py-1 border border-orange-500/30 bg-orange-500/10 text-orange-600 dark:text-orange-400">
                <Flame className="w-3.5 h-3.5 mr-1.5" />
                100원대 강의
              </Badge>
              <Badge variant="secondary" className="px-3 py-1 border border-yellow-500/30 bg-yellow-500/10 text-yellow-600 dark:text-yellow-400">
                <Star className="w-3.5 h-3.5 mr-1.5" />
                시중 200만원 강의를 100원에
              </Badge>
            </div>
            
            <h1 className="font-heading text-3xl sm:text-4xl font-bold">
              <span className="text-orange-500">100원</span>으로 시작하는<br />
              나만의 성공 스토리
            </h1>
            
            <p className="text-muted-foreground max-w-xl mx-auto">
              주식단타, 코인, 스타트업, 쇼츠... 필요한 것만 골라 배우세요.
              강의 한 개에 100원대, 부담 없이 시작하세요.
            </p>
            
            <div className="relative max-w-xl mx-auto">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                type="search"
                placeholder="배우고 싶은 주제를 검색하세요..."
                className="pl-12 pr-4 h-12 text-base rounded-full border-2 border-orange-500/20 focus:border-orange-500/40"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                data-testid="input-search"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="py-4">
        <div className="container mx-auto px-4">
          <div className="flex flex-wrap justify-center gap-2">
            <Button
              variant={selectedCategory === null ? "default" : "outline"}
              size="sm"
              className={`rounded-full ${selectedCategory === null ? "bg-gradient-to-r from-orange-500 to-yellow-500 hover:from-orange-600 hover:to-yellow-600 text-white border-0" : ""}`}
              onClick={() => setSelectedCategory(null)}
              data-testid="category-all"
            >
              전체
            </Button>
            {categories.map((cat) => {
              const Icon = iconMap[cat.icon] || Code;
              const isSelected = selectedCategory === cat.id;
              return (
                <Button
                  key={cat.id}
                  variant={isSelected ? "default" : "outline"}
                  size="sm"
                  className={`rounded-full gap-2 ${isSelected ? "bg-gradient-to-r from-orange-500 to-yellow-500 hover:from-orange-600 hover:to-yellow-600 text-white border-0" : ""}`}
                  onClick={() => setSelectedCategory(cat.id)}
                  data-testid={`category-${cat.id}`}
                >
                  <Icon className="w-4 h-4" />
                  {cat.name}
                </Button>
              );
            })}
          </div>
        </div>
      </section>

      {!isSearchMode && featuredCourses.length > 0 && (
        <section className="py-8 sm:py-12">
          <div className="container mx-auto px-4">
            <div className="flex items-center gap-2 mb-6">
              <Flame className="w-5 h-5 text-orange-500" />
              <h2 className="font-heading text-xl sm:text-2xl font-semibold">
                지금 뜨는 <span className="text-orange-500">100원</span> 강의
              </h2>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {isLoadingFeatured ? (
                <>
                  <CourseCardSkeleton />
                  <CourseCardSkeleton />
                  <CourseCardSkeleton />
                </>
              ) : (
                featuredCourses.map((course) => (
                  <CourseCard key={course.id} course={course} featured />
                ))
              )}
            </div>
          </div>
        </section>
      )}

      <section className="py-8 sm:py-12 bg-card/30">
        <div className="container mx-auto px-4">
          {isSearchMode ? (
            <div className="text-center mb-6">
              <h2 className="font-heading text-xl sm:text-2xl font-semibold">
                "{debouncedSearch}" 검색 결과
              </h2>
              <p className="text-muted-foreground mt-1">
                {isSearching ? "검색 중..." : `${filteredCourses.length}개의 강의를 찾았습니다`}
              </p>
            </div>
          ) : (
            <h2 className="font-heading text-xl sm:text-2xl font-semibold mb-6">
              {selectedCategory 
                ? categories.find(c => c.id === selectedCategory)?.name + " 강의"
                : "전체 강의"
              }
            </h2>
          )}

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {(isSearchMode ? isSearching : isLoadingCourses) ? (
              <>
                <CourseCardSkeleton />
                <CourseCardSkeleton />
                <CourseCardSkeleton />
                <CourseCardSkeleton />
              </>
            ) : filteredCourses.length === 0 ? (
              <div className="col-span-full text-center py-12 text-muted-foreground">
                {isSearchMode 
                  ? `"${debouncedSearch}"에 대한 검색 결과가 없습니다.`
                  : "해당 카테고리에 강의가 없습니다."}
              </div>
            ) : (
              filteredCourses.map((course) => (
                <CourseCard 
                  key={course.id} 
                  course={course} 
                  suitabilityScore={isSearchMode ? course.suitabilityScore : undefined}
                />
              ))
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
