import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { Activity, PackageSearch, ScanEye, ShieldCheck } from "lucide-react";
import { z } from "zod";
import { AgentLog } from "@/components/detect/AgentLog";
import { LogoMark } from "@/components/detect/bits";
import { Matches } from "@/components/detect/Matches";
import { ReportFound } from "@/components/detect/ReportFound";
import { ReportLost } from "@/components/detect/ReportLost";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { dashboardQuery } from "@/lib/detect/queries";

const TABS = [
  { value: "found", label: "Report Found Item", icon: ScanEye },
  { value: "lost", label: "Report Lost Item", icon: PackageSearch },
  { value: "matches", label: "Live Matches & Verification", icon: ShieldCheck },
  { value: "log", label: "Agent Collaboration Log", icon: Activity },
] as const;

const DESCRIPTION =
  "Report found and lost items on campus. AI agents catalogue, match and verify the real owner before release.";

// The home route ships no og:image, so serve-time hosting can inject the project's social preview.
export const Route = createFileRoute("/")({
  validateSearch: z.object({ tab: z.string().optional() }),
  loader: ({ context }) => context.queryClient.ensureQueryData(dashboardQuery),
  head: () => ({
    meta: [
      { title: "DetectAI: Campus Lost & Found" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "DetectAI: Campus Lost & Found" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  errorComponent: DashboardError,
  notFoundComponent: () => <p className="p-8 text-center">Page not found.</p>,
  component: Index,
});

function DashboardError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
      <h1 className="text-2xl font-semibold">The dashboard didn't load</h1>
      <p className="text-muted-foreground">Please try again in a moment.</p>
      <Button
        onClick={() => {
          void router.invalidate();
          reset();
        }}
      >
        Try again
      </Button>
    </div>
  );
}

function Index() {
  const { data } = useSuspenseQuery(dashboardQuery);
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const tab = TABS.some((t) => t.value === search.tab) ? (search.tab ?? "found") : "found";
  const goTo = (value: string) => void navigate({ to: ".", search: { tab: value } });

  const stats = [
    { label: "Found items", value: data.found.length },
    { label: "Lost reports", value: data.lost.length },
    { label: "Open matches", value: data.matches.filter((m) => m.status === "open").length },
    { label: "Returned", value: data.matches.filter((m) => m.status === "claimed").length },
  ];

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-4 sm:px-6">
          <LogoMark className="size-10 shrink-0" />
          <div className="min-w-0">
            <h1 className="truncate text-xl font-bold sm:text-2xl">
              Detect<span className="text-primary">AI</span>
            </h1>
            <p className="truncate text-sm text-muted-foreground">Campus Lost &amp; Found</p>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6">
        <dl className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label} className="rounded-xl border border-border bg-card px-4 py-3">
              <dt className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{stat.label}</dt>
              <dd className="font-display text-3xl font-bold">{stat.value}</dd>
            </div>
          ))}
        </dl>

        <Tabs value={tab} onValueChange={goTo}>
          <TabsList className="grid h-auto w-full grid-cols-2 gap-1 border border-border bg-card p-1 lg:grid-cols-4">
            {TABS.map(({ value, label, icon: Icon }) => (
              <TabsTrigger
                key={value}
                value={value}
                className="h-auto min-w-0 gap-2 whitespace-normal px-3 py-2.5 text-left font-semibold text-foreground data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
              >
                <Icon className="size-4 shrink-0" />
                <span className="min-w-0">{label}</span>
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value="found" className="mt-6">
            <ReportFound items={data.found} />
          </TabsContent>
          <TabsContent value="lost" className="mt-6">
            <ReportLost items={data.lost} onMatched={() => goTo("matches")} />
          </TabsContent>
          <TabsContent value="matches" className="mt-6">
            <Matches data={data} />
          </TabsContent>
          <TabsContent value="log" className="mt-6">
            <AgentLog logs={data.logs} />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
