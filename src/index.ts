import { Elysia, t } from "elysia";
import { google } from "googleapis";

const app = new Elysia()
  .get("/", () => Bun.file(import.meta.dirname + "/index.html"))
  .post(
    "/",
    ({ body: { clientId, clientSecret, scope }, redirect }) => {
      const oauth2 = new google.auth.OAuth2(
        clientId,
        clientSecret,
        "http://localhost:3000/callback",
      );

      const url = oauth2.generateAuthUrl({
        access_type: "offline",
        scope,
        prompt: "consent",
      });

      return redirect(url);
    },
    {
      body: t.Object({
        clientId: t.String(),
        clientSecret: t.String(),
        scope: t.Union([t.Array(t.String()), t.String()]),
      }),
    },
  )
  .get("/callback", () => Bun.file(import.meta.dirname + "/callback.html"))
  .post(
    "/token",
    async ({ body: { clientId, clientSecret, code } }) => {
      const oauth2 = new google.auth.OAuth2(
        clientId,
        clientSecret,
        "http://localhost:3000/callback",
      );

      const tokens = await oauth2.getToken(code);
      return tokens;
    },
    {
      body: t.Object({
        clientId: t.String(),
        clientSecret: t.String(),
        code: t.String(),
      }),
    },
  )
  .listen(3000);

console.log(
  `🦊 Elysia is running at ${app.server?.hostname}:${app.server?.port}`,
);
