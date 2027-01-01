import { createHandler, StartServer } from "@solidjs/start/server";
export default createHandler((e) => {
  e.response.headers.set("Cache-Control", "private, no-store");
  e.response.headers.set("X-Content-Type-Options", "nosniff");
  e.response.headers.set(
    "Content-Security-Policy",
    "frame-ancestors 'none'; base-uri 'self'; object-src 'none'"
  );
  return (
    <StartServer
      document={(p) => (
        <html lang="id">
          <head>
            <meta charset="utf-8" />
            <meta name="viewport" content="width=device-width, initial-scale=1" />
            <link rel="icon" href="/brand/favicon.svg" />
            <title>LaporWarga | Layanan laporan lingkungan</title>
            {p.assets}
          </head>
          <body>
            <div id="app">{p.children}</div>
            {p.scripts}
          </body>
        </html>
      )}
    />
  );
});
