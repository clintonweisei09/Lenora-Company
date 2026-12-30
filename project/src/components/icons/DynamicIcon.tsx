import {
  Building2, Route, Waypoints, Grid3x3, Compass, HardHat, Droplets, Mountain,
  Map, ClipboardList, Building, Wrench, Trees, Network, Shield, Award,
  Lightbulb, Handshake, Leaf, Users, Layers, Gauge, CheckCircle2,
  type LucideIcon,
} from 'lucide-react';

const ICONS: Record<string, LucideIcon> = {
  Building2, Route, Waypoints, Grid3x3, Compass, HardHat, Droplets, Mountain,
  Map, ClipboardList, Building, Wrench, Trees, Network, Shield, Award,
  Lightbulb, Handshake, Leaf, Users, Layers, Gauge, CheckCircle2,
};

export function DynamicIcon({
  name,
  className,
  size,
}: {
  name: string;
  className?: string;
  size?: number;
}) {
  const Icon = ICONS[name] || HardHat;
  return <Icon className={className} size={size} />;
}
