import { ArrowLeftRight, Layers, PieChart, Wallet } from "lucide-react";
import { Card } from "@/components/ui/Card";

/** Static "Coming soon" preview. Deliberately has no controls: nothing here is implemented yet. */
const SAMPLE_WORKSPACES = [
  { region: "India", code: "IN", currency: "INR", symbol: "₹" },
  { region: "UAE", code: "AE", currency: "AED", symbol: "د.إ" },
] as const;

const FEATURES = [
  { Icon: Wallet, title: "Independent accounts and transactions", text: "Each region keeps its own ledger." },
  { Icon: PieChart, title: "Separate budgets and reports", text: "Plan and review every region on its own." },
  {
    Icon: ArrowLeftRight,
    title: "Switch regions without signing out",
    text: "Move between workspaces from one account.",
  },
] as const;

function ComingSoonBadge() {
  return (
    <span className="inline-flex shrink-0 items-center rounded-full bg-accent/10 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-accent">
      Coming soon
    </span>
  );
}

export function MultiWorkspacePreview() {
  return (
    <Card>
      <div className="space-y-5">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent/10 text-accent">
            <Layers className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-[15px] font-semibold tracking-tight text-fg">Multi-Workspace</h3>
              <ComingSoonBadge />
            </div>
            <p className="mt-1 text-sm text-fg-muted">
              Manage your finances across different countries and regions from one account.
            </p>
          </div>
        </div>

        <div aria-label="Example workspaces" role="group" className="grid gap-2 sm:grid-cols-2">
          {SAMPLE_WORKSPACES.map((ws) => (
            <div key={ws.code} className="glass-track flex items-center gap-3 rounded-xl px-3.5 py-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-line text-base font-semibold text-fg">
                {ws.symbol}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-fg">{ws.region} workspace</p>
                <p className="font-mono text-xs text-fg-subtle">{ws.currency}</p>
              </div>
            </div>
          ))}
        </div>

        <ul className="space-y-3 border-t border-line pt-5">
          {FEATURES.map(({ Icon, title, text }) => (
            <li key={title} className="flex items-start gap-3">
              <Icon className="mt-0.5 h-4 w-4 shrink-0 text-fg-subtle" aria-hidden="true" />
              <div className="min-w-0">
                <p className="text-sm font-medium text-fg">{title}</p>
                <p className="text-xs text-fg-subtle">{text}</p>
              </div>
            </li>
          ))}
        </ul>

        <p className="rounded-xl bg-accent/10 px-3.5 py-3 text-sm text-fg-muted">
          Multi-Workspace is coming soon. Soon you&apos;ll be able to manage financial environments such as India
          and UAE independently, all from one Finance Tracker account.
        </p>
      </div>
    </Card>
  );
}
