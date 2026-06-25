"use client";

import { useState, useEffect } from "react";

interface MyImageProps {
  src?: string;
  alt: string;
  className?: string;
  onLoad?: React.ReactEventHandler<HTMLImageElement>;
}

export default function MyImage({
  src,
  alt,
  className,
  onLoad,
}: MyImageProps) {
  const [image, setImage] = useState(src || "/placeholder.png");

  useEffect(() => {
    setImage(src || "/placeholder.png");
  }, [src]);

  const handleError = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const target = e.currentTarget;

    if (!target.src.includes("placeholder.png")) {
      setImage("/placeholder.png");
    }
  };

  return (
    <img
      src={image}
      alt={alt}
      loading="lazy"
      decoding="async"
      className={className}
      onError={handleError}
      onLoad={onLoad}
    />
  );
}