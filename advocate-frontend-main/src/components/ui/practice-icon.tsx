import { Briefcase, Building2, ClipboardCheck, Copyright, Cpu, FileSearch, FileText, Gavel, GraduationCap, Key, Landmark, Lock, Pill, Scale, Search, ShieldCheck, Users, type LucideIcon } from 'lucide-react';

/** Icon names are stored as plain strings in the database so the admin can pick one. Unknown names fall back to Scale. */
export const iconOptions: Record<string, LucideIcon> = {
  shield: ShieldCheck, key: Key, lock: Lock, scale: Scale, 'file-search': FileSearch, pill: Pill, cpu: Cpu, briefcase: Briefcase, gavel: Gavel, 'file-text': FileText,
  copyright: Copyright, landmark: Landmark, search: Search, 'graduation-cap': GraduationCap, 'clipboard-check': ClipboardCheck, building: Building2, users: Users,
};

export function PracticeIcon({ name, className }: { name: string; className?: string }) {
  const Icon = iconOptions[name] ?? Scale;
  return <Icon aria-hidden className={className} />;
}
