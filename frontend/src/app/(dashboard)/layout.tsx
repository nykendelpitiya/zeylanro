export default function DashboardRouteLayout({ children }: LayoutProps<'/'>) {
  return (
    <div className="min-h-screen bg-background text-foreground">
      {children}
    </div>
  );
}
