import { SEASON_LABEL } from '@/lib/format';
import type { Season } from '@/lib/types';
import { Badge } from './ui';

/** Uma família de cor só (identidade Veloso): a temporada varia em tom, não em matiz distante. */
const COLORS: Record<Season, string> = {
  LONG_HOLIDAY: 'bg-c1/15 text-c1 ring-1 ring-c1/30',
  VACATION: 'bg-c2/15 text-c2 ring-1 ring-c2/30',
  YEAR_END: 'bg-c3/15 text-c3 ring-1 ring-c3/30',
};

/** onImage: sobre foto o fundo é escuro translúcido, para ler em qualquer imagem. */
export const SeasonBadge = ({ season, onImage = false }: { season: Season; onImage?: boolean }) => (
  <Badge className={onImage ? 'bg-black/55 text-white ring-1 ring-white/20 backdrop-blur' : COLORS[season]}>
    {onImage && <span className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full" style={{ background: `var(--${season === 'LONG_HOLIDAY' ? 'c1' : season === 'VACATION' ? 'c2' : 'c3'})` }} />}
    {SEASON_LABEL[season]}
  </Badge>
);
