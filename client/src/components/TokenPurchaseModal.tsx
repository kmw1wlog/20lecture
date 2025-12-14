import { useState } from "react";
import { Check, Sparkles, Loader2 } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { TokenDisplay } from "./TokenIcon";
import { tokenPackages, type TokenPackage } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";

interface TokenPurchaseModalProps {
  onClose: () => void;
}

export function TokenPurchaseModal({ onClose }: TokenPurchaseModalProps) {
  const [selectedPackage, setSelectedPackage] = useState<TokenPackage | null>(null);
  const { toast } = useToast();
  const { isAuthenticated } = useAuth();

  const purchaseMutation = useMutation({
    mutationFn: async (pkg: TokenPackage) => {
      return apiRequest("POST", "/api/token-purchase", {
        amount: pkg.tokens + pkg.bonus,
        packageName: pkg.name,
      });
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast({
        title: "코인 충전 완료!",
        description: `${variables.tokens + variables.bonus} 코인이 충전되었습니다.`,
      });
      onClose();
    },
    onError: (error: Error) => {
      toast({
        title: "충전 실패",
        description: error.message || "코인 충전에 실패했습니다.",
        variant: "destructive",
      });
    },
  });

  const handlePurchase = () => {
    if (!selectedPackage) return;
    
    if (!isAuthenticated) {
      toast({
        title: "로그인 필요",
        description: "코인을 충전하려면 먼저 로그인해주세요.",
        variant: "destructive",
      });
      return;
    }
    
    purchaseMutation.mutate(selectedPackage);
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("ko-KR").format(price) + "원";
  };

  return (
    <div className="space-y-6">
      <p className="text-muted-foreground">
        원하는 패키지를 선택하고 코인을 충전하세요. 보너스 코인도 함께 지급됩니다!
      </p>

      <div className="grid grid-cols-2 gap-3">
        {tokenPackages.map((pkg) => {
          const isSelected = selectedPackage?.id === pkg.id;
          const totalTokens = pkg.tokens + pkg.bonus;
          const pricePerToken = Math.round(pkg.price / totalTokens);

          return (
            <Card
              key={pkg.id}
              className={`relative p-4 cursor-pointer transition-all hover-elevate ${
                isSelected ? "ring-2 ring-primary" : ""
              }`}
              onClick={() => setSelectedPackage(pkg)}
              data-testid={`token-package-${pkg.id}`}
            >
              {pkg.bonus > 0 && (
                <div className="absolute -top-2 -right-2 bg-primary text-primary-foreground text-xs font-medium px-2 py-0.5 rounded-full flex items-center gap-1">
                  <Sparkles className="w-3 h-3" />
                  +{pkg.bonus}
                </div>
              )}

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-heading font-semibold">{pkg.name}</span>
                  {isSelected && (
                    <div className="w-5 h-5 rounded-full bg-primary flex items-center justify-center">
                      <Check className="w-3 h-3 text-primary-foreground" />
                    </div>
                  )}
                </div>

                <div className="flex items-baseline gap-1">
                  <TokenDisplay amount={totalTokens} size="lg" />
                </div>

                <div className="text-lg font-semibold">{formatPrice(pkg.price)}</div>

                <div className="text-xs text-muted-foreground">
                  코인당 {formatPrice(pricePerToken)}
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      <div className="flex gap-3">
        <Button
          variant="outline"
          className="flex-1"
          onClick={onClose}
          data-testid="button-cancel-purchase"
        >
          취소
        </Button>
        <Button
          className="flex-1"
          disabled={!selectedPackage || purchaseMutation.isPending}
          onClick={handlePurchase}
          data-testid="button-confirm-purchase"
        >
          {purchaseMutation.isPending ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              처리 중...
            </>
          ) : selectedPackage ? (
            formatPrice(selectedPackage.price) + " 결제하기"
          ) : (
            "패키지를 선택하세요"
          )}
        </Button>
      </div>
    </div>
  );
}
