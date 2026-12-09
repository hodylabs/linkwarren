import { useEffect, useState } from "react";
import { api, type AnalyticsReport } from "../api";
import { fmt } from "../analytics/view";

/**
 * The Links page's open figures for the last 7 days, read from the analytics report the Analytics page uses (no new endpoint).
 * Scoped to the current domain when one is picked. A failed read, or a report missing its recent clicks, shows nothing rather
 * than numbers that look complete.
 */
export function LinkFigures({ domainId }: { domainId: string | null }) {
  const [r, setR] = useState<AnalyticsReport | null>(null);
  useEffect(() => {
    const ac = new AbortController();
    setR(null);
    const q = domainId ? `range=7&domains=${encodeURIComponent(domainId)}` : "range=7";
    api<AnalyticsReport>("GET", `/api/analytics?${q}`, undefined, ac.signal).then(setR, () => undefined);
    return () => ac.abort();
  }, [domainId]);
  // "unavailable": Analytics Engine could not be read, so recent clicks are missing; partial totals would read as low traffic.
  if (!r || r.live === "unavailable") return null;
  const { clicks, qr, prevClicks } = r.totals;
  const top = r.links[0];
  const change = prevClicks ? Math.round(((clicks - prevClicks) / prevClicks) * 100) : null;
  return (
    <dl className="figs" aria-label="Last 7 days">
      <div>
        <dt>Clicks, 7 days</dt>
        <dd>{fmt(clicks)}</dd>
        {change !== null && <small className={change > 0 ? "up" : undefined}>{`${change > 0 ? "+" : ""}${change}% on the 7 days before`}</small>}
      </div>
      <div>
        <dt>QR scans</dt>
        <dd>{fmt(qr)}</dd>
        {clicks > 0 && <small>{Math.round((100 * qr) / clicks)}% of all clicks</small>}
      </div>
      {top && top.clicks > 0 && (
        <div>
          <dt>Top link</dt>
          <dd className="mono" title={`${top.host}/${top.slug}`}>{`${top.host}/${top.slug}`}</dd>
          <small>{`${fmt(top.clicks)} clicks`}</small>
        </div>
      )}
    </dl>
  );
}
