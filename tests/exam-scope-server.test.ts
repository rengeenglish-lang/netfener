import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";
import * as policy from "../lib/exam-access-scope";

function load(file: string, dependencies: Record<string, unknown>) {
  const js = ts.transpileModule(readFileSync(file, "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true } }).outputText;
  const module = { exports: {} as Record<string, (...args: any[]) => any> };
  new Function("require", "module", "exports", js)((name: string) => {
    if (!(name in dependencies)) throw new Error(`Unmocked dependency: ${name}`);
    return dependencies[name];
  }, module, module.exports);
  return module.exports;
}

test("server auth defaults deny Cambridge accounts but permits explicit Cambridge handlers", async () => {
  let account: any = { id: "student-a", role: "STUDENT", isActive: true, examAccessScope: "CAMBRIDGE_ONLY" };
  const context = load("server/auth/context.ts", {
    "server-only": {}, react: { cache: (fn: unknown) => fn },
    "next/navigation": { forbidden: () => { throw new Error("403"); }, redirect: () => { throw new Error("login"); } },
    "@/auth": { auth: async () => ({ user: { id: "student-a" } }) },
    "@/server/db": { db: { user: { findUnique: async () => account } } },
  });
  await assert.rejects(context.getAuthContext(), /403/);
  assert.equal((await context.getAuthContext(true)).id, "student-a");
  await assert.rejects(context.requireAdministrator(), /403/);
  account = { ...account, examAccessScope: "ALL" };
  assert.equal((await context.getAuthContext()).id, "student-a");
  await assert.rejects(context.requireStaff(), /403/);
  account.isActive = false;
  assert.equal(await context.getAuthContext(true), null);
});

test("proxy enforces live scope for direct pages, APIs and action tunnelling without changing ordinary users", async () => {
  let scope = "CAMBRIDGE_ONLY";
  class NextResponse extends Response {
    static redirect(url: URL, status = 307) { return new Response(null, { status, headers: { location: String(url) } }); }
    static json(data: unknown, options: ResponseInit) { return Response.json(data, options); }
  }
  const proxy = load("proxy.ts", {
    "next-auth": () => ({ auth: (handler: unknown) => handler }),
    "next/server": { NextResponse }, "@/auth.config": { authConfig: {} },
    "@/server/db": { db: { user: { findUnique: async () => ({ isActive: true, examAccessScope: scope }) } } },
    "@/lib/exam-access-scope": policy,
  }).default;
  const request = (path: string, method = "GET", authenticated = true, action = false) => ({ url: `https://netfener.com${path}`, nextUrl: new URL(`https://netfener.com${path}`), method, auth: authenticated ? { user: { id: "student-a" } } : null, headers: new Headers(action ? { "next-action": "unrelated-action" } : {}) });
  assert.equal(await proxy(request("/cambridge/testler/starters-1")), undefined);
  const denied = await proxy(request("/exams/yds"));
  assert.equal(denied.status, 307);
  assert.equal(denied.headers.get("location"), "https://netfener.com/cambridge/testler");
  assert.equal((await proxy(request("/api/ebooks/test"))).status, 403);
  assert.equal((await proxy(request("/cambridge/testler", "POST", true, true))).status, 403);
  assert.equal(await proxy(request("/api/cambridge/attempts", "POST")), undefined);
  assert.equal(await proxy(request("/api/auth/signout", "POST")), undefined);
  scope = "ALL";
  assert.equal(await proxy(request("/exams/yds")), undefined);
  assert.equal(await proxy(request("/dashboard", "GET")), undefined);
  assert.equal((await proxy(request("/dashboard", "GET", false))).status, 307);
  assert.equal(await proxy(request("/exams/yds", "GET", false)), undefined);
});

test("Cambridge save endpoint rejects cross-origin and oversized writes and reports unauthenticated requests", async () => {
  let calls = 0;
  let result: any = { status: "saved", id: "own-attempt" };
  const route = load("app/api/cambridge/attempts/route.ts", { "@/app/actions/cambridge-attempts": { saveCambridgeAttempt: async () => { calls++; return result; } } });
  const request = (origin: string, body = "{}") => new Request("https://netfener.com/api/cambridge/attempts", { method: "POST", headers: { origin }, body });
  assert.equal((await route.POST(request("https://attacker.test"))).status, 403);
  assert.equal((await route.POST(request("https://netfener.com", "x".repeat(65537)))).status, 413);
  assert.equal((await route.POST(request("https://netfener.com", "invalid"))).status, 400);
  assert.equal(calls, 0);
  assert.equal((await route.POST(request("https://netfener.com"))).status, 200);
  result = { status: "guest" };
  assert.equal((await route.POST(request("https://netfener.com"))).status, 401);
});
