import { render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { fakeApi } from "../test/fakeApi";
import { LinkFigures } from "./Figures";

const report = (totals: object, links: object[] = []) => ({
  from: "2026-12-03", to: "2026-12-09", unit: "day", live: "ok", truncated: false, series: [], domains: [], countries: [], devices: [], referrers: [],
  totals: { clicks: 0, qr: 0, typed: 0, bots: 0, visitors: null, prevClicks: null, ...totals }, links,
});

describe("LinkFigures", () => {
  it("shows 7 day clicks with the change, the QR share and the top link, scoped to the picked domain", async () => {
    const api = fakeApi({
      "GET /api/analytics": () => ({ body: report({ clicks: 1200, qr: 300, prevClicks: 1000 }, [{ linkId: "l1", domainId: "d1", host: "go.example.com", slug: "spring", clicks: 400 }]) }),
    });
    render(<LinkFigures domainId="d1" />);
    expect(await screen.findByText("1,200")).toBeTruthy();
    expect(screen.getByText("+20% on the 7 days before")).toBeTruthy();
    expect(screen.getByText("25% of all clicks")).toBeTruthy();
    expect(screen.getByText("go.example.com/spring")).toBeTruthy();
    expect(api.calls.map((c) => c.path)).toContain("/api/analytics?range=7&domains=d1");
  });

  it("shows nothing when the report cannot be read", async () => {
    fakeApi({});
    const { container } = render(<LinkFigures domainId={null} />);
    await new Promise((r) => setTimeout(r, 20));
    expect(container.textContent).toBe("");
  });

  it("shows nothing when the recent clicks could not be read", async () => {
    const api = fakeApi({ "GET /api/analytics": () => ({ body: { ...report({ clicks: 5 }), live: "unavailable" } }) });
    const { container } = render(<LinkFigures domainId={null} />);
    await waitFor(() => expect(api.calls.length).toBe(1));
    await new Promise((r) => setTimeout(r, 20));
    expect(container.textContent).toBe("");
  });

  it("leaves out the change with no earlier week and the top link with no clicks", async () => {
    fakeApi({ "GET /api/analytics": () => ({ body: report({ clicks: 0 }) }) });
    render(<LinkFigures domainId={null} />);
    expect((await screen.findAllByText("0")).length).toBe(2);
    expect(screen.queryByText(/on the 7 days before/)).toBeNull();
    expect(screen.queryByText("Top link")).toBeNull();
  });
});
