import { SEASON_LABEL } from '@/lib/format';
import type { Season } from '@/lib/types';
import { Badge } from './ui';

const COLORS: Record<Season, string> = {
  LONG_HOLIDAY: 'bg-amber-100 text-amber-800',
  VACATION: 'bg-sea-100 text-sea-800',
  YEAR_END: 'bg-violet-100 text-violet-800',
};

export const SeasonBadge = ({ season }: { season: Season }) => <Badge className={COLORS[season]}>{SEASON_LABEL[season]}</Badge>;
