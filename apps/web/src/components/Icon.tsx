import type { ComponentType } from 'react';
import {
  Trees, Gauge, Grid2X2, Telescope, RefreshCcw, Link2, Layers, Building2, GitBranch, Mountain, Orbit, Boxes, Crown, Swords,
  Sword, BookOpen, Zap, Brain, Skull, Flame, Target, Crosshair, GraduationCap, Globe2, Star, Trophy, Footprints, Sparkles,
  Snowflake, Moon, Sun, Gem, Shield, Wind, Tag, Bug, Repeat, Terminal, Cpu, Coffee, Braces, type LucideProps,
} from 'lucide-react';

const MAP: Record<string, ComponentType<LucideProps>> = {
  Trees, Gauge, Grid2X2, Telescope, RefreshCcw, Link2, Layers, Building2, GitBranch, Mountain, Orbit, Boxes, Crown, Swords,
  Sword, BookOpen, Zap, Brain, Skull, Flame, Target, Crosshair, GraduationCap, Globe2, Star, Trophy, Footprints, Sparkles,
  Snowflake, Moon, Sun, Gem, Shield, Wind, Tag, Bug, Repeat, Terminal, Cpu, Coffee, Braces,
};

export function Icon({ name, ...props }: { name?: string | null } & LucideProps) {
  const Cmp = (name && MAP[name]) || Sparkles;
  return <Cmp {...props} />;
}
