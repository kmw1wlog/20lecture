import tokenIconUrl from "@assets/generated_images/learncoin_educational_token_icon.png";

interface TokenIconProps {
  size?: "sm" | "md" | "lg";
  className?: string;
}

const sizeMap = {
  sm: "w-4 h-4",
  md: "w-5 h-5",
  lg: "w-6 h-6",
};

export function TokenIcon({ size = "md", className = "" }: TokenIconProps) {
  return (
    <img
      src={tokenIconUrl}
      alt="MLecture"
      className={`${sizeMap[size]} ${className} inline-block`}
    />
  );
}

interface TokenDisplayProps {
  amount: number;
  size?: "sm" | "md" | "lg";
  showLabel?: boolean;
  className?: string;
}

export function TokenDisplay({ amount, size = "md", showLabel = false, className = "" }: TokenDisplayProps) {
  const textSize = size === "sm" ? "text-sm" : size === "lg" ? "text-lg" : "text-base";
  
  return (
    <span className={`inline-flex items-center gap-1.5 ${className}`}>
      <TokenIcon size={size} />
      <span className={`font-medium ${textSize}`}>{amount}</span>
      {showLabel && <span className={`text-muted-foreground ${textSize}`}>코인</span>}
    </span>
  );
}

interface TokenPriceProps {
  price: number;
  originalPrice?: number;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function TokenPrice({ price, originalPrice, size = "md", className = "" }: TokenPriceProps) {
  const textSize = size === "sm" ? "text-sm" : size === "lg" ? "text-lg font-semibold" : "text-base";
  
  return (
    <span className={`inline-flex items-center gap-1.5 ${className}`}>
      <TokenIcon size={size} />
      <span className={`font-medium ${textSize}`}>{price}</span>
      {originalPrice && originalPrice > price && (
        <span className="text-muted-foreground line-through text-sm">{originalPrice}</span>
      )}
    </span>
  );
}
