import logoAsset from "@/assets/beauty-success-logo.png.asset.json";
import { cn } from "@/lib/utils";

/** The official Beauty Success butterfly mark — always the original artwork, never redrawn. */
export function BrandLogo({ size = 44, className }: { size?: number; className?: string }) {
  return (
    <img
      src={logoAsset.url}
      alt="Beauty Success"
      width={size}
      height={size}
      className={cn("select-none", className)}
      style={{ width: size, height: size }}
      draggable={false}
    />
  );
}
