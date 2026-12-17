import { describe, expect, it } from "vitest";
import { isAuthorized } from "@/lib/admin-auth";

const basic = (s: string) => `Basic ${Buffer.from(s).toString("base64")}`;

describe("isAuthorized", () => {
  it("accepte le bon mot de passe, quel que soit le nom", () => {
    expect(isAuthorized(basic("sam:secret"), "secret")).toBe(true);
    expect(isAuthorized(basic(":secret"), "secret")).toBe(true);
  });
  it("accepte un mot de passe contenant « : »", () => {
    expect(isAuthorized(basic("x:a:b"), "a:b")).toBe(true);
  });
  it("refuse un mauvais mot de passe ou un en-tête absent", () => {
    expect(isAuthorized(basic("sam:faux"), "secret")).toBe(false);
    expect(isAuthorized(null, "secret")).toBe(false);
    expect(isAuthorized("Bearer secret", "secret")).toBe(false);
  });
  it("reste fermé si aucun mot de passe n'est configuré", () => {
    expect(isAuthorized(basic("sam:"), undefined)).toBe(false);
    expect(isAuthorized(basic("sam:"), "")).toBe(false);
  });
});
