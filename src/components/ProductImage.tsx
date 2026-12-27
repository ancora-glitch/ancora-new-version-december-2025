import { useState, type ImgHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type ProductImageProps = ImgHTMLAttributes<HTMLImageElement> & {
  fallbackSources?: string[];
};

function ImageAttempt({ sources, alt, className, onError, ...props }: ProductImageProps & { sources: string[] }) {
  const [index, setIndex] = useState(0);
  if (!sources[index]) {
    return (
      <div role="img" aria-label={`${alt || "Product"} — Image temporarily unavailable`}
        className={cn(className, "flex items-center justify-center bg-muted text-muted-foreground")}>
        <span className="px-4 text-center text-xs leading-relaxed">Image temporarily unavailable</span>
      </div>
    );
  }
  return <img {...props} src={sources[index]} alt={alt} className={className}
    onError={(event) => { onError?.(event); setIndex((current) => current + 1); }} />;
}

export function ProductImage({ src, fallbackSources = [], ...props }: ProductImageProps) {
  const sources = [...new Set([src, ...fallbackSources].filter((url): url is string => typeof url === "string" && !!url.trim()))];
  return <ImageAttempt key={JSON.stringify(sources)} {...props} sources={sources} />;
}