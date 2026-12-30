import { PortalShell } from '@/components/admin-portal/PortalShell';

export default function PortalConsoleLayout({ children }: { children: React.ReactNode }) {
  return <PortalShell>{children}</PortalShell>;
}
