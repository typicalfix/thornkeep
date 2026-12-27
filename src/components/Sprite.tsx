import React from 'react';
import { spriteUrl } from '../data/spriteMap';

interface SpriteProps {
  spriteKey: string;
  size?: number;
  filter?: string;
  alt?: string;
  className?: string;
  style?: React.CSSProperties;
}

export const Sprite: React.FC<SpriteProps> = ({
  spriteKey,
  size = 32,
  filter,
  alt = '',
  className = '',
  style,
}) => {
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
      }}
    />
  );
};
