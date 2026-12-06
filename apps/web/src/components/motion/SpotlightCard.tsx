'use client';

import React, { useRef } from 'react';
import { Card, type CardProps } from '@ps/ui';
import { useSpotlight } from './useSpotlight';

export const SpotlightCard: React.FC<CardProps> = ({ interactive = true, ...props }) => {
  const cardRef = useRef<HTMLDivElement>(null);
  useSpotlight(cardRef, interactive);

  return <Card ref={cardRef} interactive={interactive} {...props} />;
};
