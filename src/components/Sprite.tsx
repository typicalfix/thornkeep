import React from 'react';
import { shouldFlipEnemySprite, spriteUrl } from '../data/spriteMap';

interface SpriteProps {
  spriteKey: string;
  size?: number;
  filter?: string;
  alt?: string;
  className?: string;
  style?: React.CSSProperties;
  autoFlipEnemy?: boolean;
  flipX?: boolean;
}

export const Sprite: React.FC<SpriteProps> = ({
  spriteKey,
  size = 32,
  filter,
  alt = '',
  className = '',
  style,
  autoFlipEnemy = true,
  flipX = false,
}) => {
  const shouldFlip = Boolean(flipX) || (autoFlipEnemy && shouldFlipEnemySprite(spriteKey));
  const mergedTransform = shouldFlip
    ? style?.transform
      ? `scaleX(-1) ${style.transform}`
      : 'scaleX(-1)'
    : style?.transform;

  return (
    <img
      src={spriteUrl(spriteKey)}
      alt={alt}
      width={size}
      height={size}
      decoding="async"
      draggable={false}
      className={`sprite-img ${className}`}
      style={{
        width: size,
        height: size,
        filter: filter && filter !== 'none' ? filter : undefined,
        ...style,
        ...(mergedTransform ? { transform: mergedTransform } : {}),
      }}
    />
  );
};
