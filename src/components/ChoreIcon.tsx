import React from 'react';
import {
  Droplets,
  Flame,
  HelpCircle,
  Laptop,
  Shirt,
  ThumbsUp,
  Trash2,
  Utensils,
} from 'lucide-react';
import type { ChoreType, VibeVoteType } from '@shared/types';

export const ChoreIcon: React.FC<{ choreId: ChoreType; className?: string }> = ({
  choreId,
  className = 'h-4 w-4',
}) => {
  switch (choreId) {
    case 'dishes':
      return <Utensils className={className} />;
    case 'desk':
      return <Laptop className={className} />;
    case 'laundry':
      return <Shirt className={className} />;
    case 'trash':
      return <Trash2 className={className} />;
    case 'bathroom':
      return <Droplets className={className} />;
  }
};

export const VibeIcon: React.FC<{ vote: VibeVoteType; className?: string }> = ({
  vote,
  className = 'h-3.5 w-3.5',
}) => {
  switch (vote) {
    case 'clutch':
      return <Flame className={className} />;
    case 'solid':
      return <ThumbsUp className={className} />;
    case 'sus':
      return <HelpCircle className={className} />;
  }
};

