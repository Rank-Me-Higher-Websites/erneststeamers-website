import { fireEvent, render, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import ServiceAreas from "@/pages/ServiceAreas";
import { COVERAGE_MAP } from "@/components/CoverageMap";
import { franklinParkOfficePoint, publishedTowns, serviceRegions, townCoordinates } from "@/data/serviceAreas";

const leadFields = [
  "name",
  "phone",
  "email",
  "address",
  "service",
  "rooms",
  "squareFootage",
  "preferredDate",
  "message",
  "website",
];

const banned =
  /Top-rated|High-pressure|Stain protection|Pickup & delivery|IICRC|BBB|5\.0|4\.9|★★|aggregateRating|same-day|24-hour|24 hours|non-toxic|Insured|Bonded|100%|500\+|testimonial|years in business|kids and pets|eco-friendly|Aurora|Arlington Heights/i;

const hours = /\bhours\b|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday|7 am|9 am/i;

function words(text: string) {
  return text.trim().split(/\s+/).filter(Boolean);
}

describe("service areas page", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("lists only the published towns, with one h1 and a quote form", async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true });
    vi.stubGlobal("fetch", fetchMock);

    const { container } = render(
      <MemoryRouter initialEntries={["/service-areas/"]}>
        <ServiceAreas />
      </MemoryRouter>,
    );

    expect([...container.querySelectorAll("h1")].map((node) => node.textContent)).toEqual([
      "Service Areas in Chicago & the Suburbs",
    ]);

    const main = container.querySelector("main");
    const mainText = main?.textContent ?? "";
    expect(words(mainText).length).toBeGreaterThanOrEqual(400);
    expect(mainText).toContain("Our technicians");
    expect(mainText).not.toContain("Our technicians.");
    expect(mainText).toContain("starts at $99");
    expect(mainText).toContain("How quoting works across towns");
    expect(mainText).toContain("Marketing region");
    expect(mainText).not.toContain("Bartlett office");
    expect(mainText).toContain("not an Ernest Steamers office");
    expect(mainText).toContain("(630) 830-9867");
    expect(mainText).toContain("hot-water extraction");
    expect(mainText).not.toMatch(banned);
    expect(mainText).not.toMatch(hours);

    expect(container.querySelector("a[href='tel:6304030180']")).toBeNull();
    expect(container.querySelectorAll("a[href='tel:+16308309867']").length).toBeGreaterThan(0);
    expect(mainText).not.toContain("1018 Hummingbird Way");
    expect(mainText).not.toContain("60103");
    expect(mainText).toContain("Bartlett");
    expect(mainText).toContain("10549 Crown Rd #4");
    expect(mainText).toContain("Franklin Park, IL 60131");

    const seen: string[] = [];
    for (const region of serviceRegions) {
      const card = container.querySelector(`[data-region="${region.region}"]`);
      expect(card?.querySelector("h2")?.textContent).toBe(region.region);
      const labels = [...(card?.querySelectorAll("li") ?? [])].map((item) => item.textContent);
      expect(labels).toEqual([...region.towns]);
      seen.push(...labels.filter((label): label is string => Boolean(label)));
      const townLinks = [...(card?.querySelectorAll("ul a") ?? [])];
      expect(townLinks.map((link) => link.textContent)).toEqual([...region.towns]);
      for (const link of townLinks) {
        const href = link.getAttribute("href") ?? "";
        if (link.textContent === "Franklin Park") {
          expect(href).toBe("/locations/franklin-park/");
        } else {
          expect(href).toMatch(/^\/service-areas\/[a-z-]+\/$/);
        }
      }
      expect(card?.querySelector(`a[href='${region.serviceHref}']`)?.textContent).toBe(region.serviceLabel);
      expect(region.access.split(/\s+/).filter(Boolean).length).toBeGreaterThanOrEqual(70);
    }
    const accessCopy = serviceRegions.map((region) => region.access);
    expect(new Set(accessCopy).size).toBe(accessCopy.length);
    expect(seen).toEqual([...publishedTowns]);
    expect(new Set(seen).size).toBe(seen.length);

    const photos = [...container.querySelectorAll("main picture img")];
    expect(photos.length).toBeGreaterThanOrEqual(4);
    for (const photo of photos) {
      expect(photo.getAttribute("width")).toBeTruthy();
      expect(photo.getAttribute("height")).toBeTruthy();
      const alt = photo.getAttribute("alt") ?? "";
      expect(alt.length).toBeGreaterThan(10);
      expect(alt.length).toBeLessThanOrEqual(125);
    }
    expect(photos[0].getAttribute("fetchpriority")).toBe("high");
    expect(photos.slice(1).every((photo) => photo.getAttribute("loading") === "lazy")).toBe(true);
    expect(photos.some((photo) => (photo.getAttribute("src") ?? "").includes("/images/areas/"))).toBe(true);

    const directions = [...container.querySelectorAll("a[href*='google.com/maps/search']")];
    expect(directions).toHaveLength(1);
    const hrefs = directions.map((link) => link.getAttribute("href") ?? "");
    expect(hrefs.some((href) => href.includes("Hummingbird") || href.includes("60103"))).toBe(false);
    expect(
      hrefs.some((href) => href.includes(encodeURIComponent("10549 Crown Rd #4, Franklin Park, IL 60131"))),
    ).toBe(true);

    const map = container.querySelector("#coverage-map");
    expect(map?.querySelector("path")).toBeNull();
    expect(map?.querySelectorAll("[data-town]")).toHaveLength(publishedTowns.length);
    expect(map?.querySelectorAll("[data-office='true']")).toHaveLength(1);
    expect(map?.querySelector("[data-office='true']")?.getAttribute("data-town")).toBe("Franklin Park");
    const yOf = (town: string) => Number(map?.querySelector(`[data-town="${town}"]`)?.getAttribute("data-y"));
    const xOf = (town: string) => Number(map?.querySelector(`[data-town="${town}"]`)?.getAttribute("data-x"));
    expect(yOf("Libertyville")).toBeLessThan(yOf("Orland Park"));
    expect(xOf("Elgin")).toBeLessThan(xOf("Evanston"));
    for (const town of publishedTowns) {
      expect(townCoordinates[town], town).toBeTruthy();
      expect(townCoordinates[town].lat).toBeGreaterThan(COVERAGE_MAP.minLat);
      expect(townCoordinates[town].lat).toBeLessThan(COVERAGE_MAP.maxLat);
      expect(townCoordinates[town].lon).toBeGreaterThan(COVERAGE_MAP.minLon);
      expect(townCoordinates[town].lon).toBeLessThan(COVERAGE_MAP.maxLon);
      const x = xOf(town);
      const y = yOf(town);
      expect(x).toBeGreaterThan(0);
      expect(x).toBeLessThan(COVERAGE_MAP.width);
      expect(y).toBeGreaterThan(0);
      expect(y).toBeLessThan(COVERAGE_MAP.height);
    }
    expect(franklinParkOfficePoint.lat).toBeGreaterThan(COVERAGE_MAP.minLat);
    expect(franklinParkOfficePoint.lat).toBeLessThan(COVERAGE_MAP.maxLat);

    const chicago = container.querySelector('[data-region="Chicago & Cook County"]');
    const town = (name: string) => [...(chicago?.querySelectorAll("li") ?? [])].find((item) => item.textContent === name);
    fireEvent.change(container.querySelector("#town-filter")!, { target: { value: "niles" } });
    expect(town("Niles")?.hasAttribute("hidden")).toBe(false);
    expect(town("Chicago")?.hasAttribute("hidden")).toBe(true);
    expect(town("Chicago")?.textContent).toBe("Chicago");
    expect(container.querySelector("#areas-quote-form [name='address']")).toHaveProperty("value", "Niles, IL");

    const form = container.querySelector("#areas-quote-form");
    expect(form?.querySelector("[name='website']")?.closest("[aria-hidden='true']")).toBeTruthy();
    for (const name of leadFields) {
      expect(form?.querySelector(`[name='${name}']`)).toBeTruthy();
    }
    expect(form?.getAttribute("action")).toBeNull();

    fireEvent.change(form!.querySelector("[name='name']")!, { target: { value: "Ada Lovelace" } });
    fireEvent.change(form!.querySelector("[name='phone']")!, { target: { value: "6305550100" } });
    fireEvent.change(form!.querySelector("[name='email']")!, { target: { value: "ada@example.com" } });
    fireEvent.change(form!.querySelector("[name='address']")!, { target: { value: "1 Oak St, Niles, IL" } });
    fireEvent.change(form!.querySelector("[name='service']")!, { target: { value: "Carpet Cleaning" } });
    fireEvent.submit(form!);

    await waitFor(() => expect(fetchMock).toHaveBeenCalled());
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe("/api/leads");
    expect(init.method).toBe("POST");
    const body = JSON.parse(String(init.body));
    expect(body).toMatchObject({
      name: "Ada Lovelace",
      phone: "6305550100",
      email: "ada@example.com",
      address: "1 Oak St, Niles, IL",
      service: "Carpet Cleaning",
      website: "",
    });
    for (const name of ["rooms", "squareFootage", "preferredDate", "message", "source"]) {
      expect(body).toHaveProperty(name);
    }

    expect(container.querySelector("a[href='/services/']")).toBeTruthy();
    expect(main?.querySelector("a[href='/services/carpet-cleaning/']")).toBeTruthy();
    expect(main?.querySelector("a[href='/services/upholstery-cleaning/']")).toBeTruthy();
    expect(main?.querySelector("a[href='/services/area-rug-cleaning/']")).toBeTruthy();
    expect(main?.querySelector("a[href='/services/tile-grout-cleaning/']")).toBeTruthy();
    expect(main?.querySelector("a[href='/services/commercial-carpet-cleaning/']")).toBeTruthy();
    expect(container.querySelector("a[href='/blog/']")).toBeTruthy();
    expect(container.querySelector("a[href='/blog/carpet-cleaning-tips-homeowners/']")).toBeTruthy();
    expect(container.querySelector("a[href='#areas-quote']")).toBeTruthy();

    for (const link of container.querySelectorAll("a[href^='/']")) {
      const href = link.getAttribute("href") ?? "";
      const base = href.split(/[?#]/)[0];
      if (base === "/" || base.includes(".")) continue;
      expect(base.endsWith("/"), href).toBe(true);
      if (base.includes("/locations/")) expect(base).toBe("/locations/franklin-park/");
      expect(base.toLowerCase().includes("bartlett")).toBe(false);
    }
  });
});
