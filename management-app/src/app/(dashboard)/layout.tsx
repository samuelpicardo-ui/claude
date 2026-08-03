import { NavShell } from "@/components/nav-shell";

export default function DashboardLayout({ children }: LayoutProps<"/">) {
  return <NavShell>{children}</NavShell>;
}
