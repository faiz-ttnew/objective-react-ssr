import express from "express";
import { createServer as createViteServer } from "vite";
import { fileURLToPath } from "url";
import path from "path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function startServer() {
  const app = express();

  // Create vite server in middleware mode
  const vite = await createViteServer({
    server: { middlewareMode: true },
    root: path.resolve(__dirname, "../"),
  });

  app.use(vite.middlewares);

  app.use("/", async (req, res) => {
    try {
      const { render } = await vite.ssrLoadModule("../entry.server.jsx");
      const { appHtml } = render();

      const html = `
        <!DOCTYPE html>
        <html>
          <head>
            <title>SSR App</title>
          </head>
          <body>
            <div id="root">${appHtml}</div>
            <script type="module" src="../entry.client.jsx"></script>
          </body>
        </html>
      `;

      res.status(200).set({ "Content-Type": "text/html" }).end(html);
    } catch (e) {
      vite.ssrFixStacktrace(e);
      console.error(e);
      res.status(500).end(e.message);
    }
  });

  app.listen(3000, () => {
    console.log("SSR dev server running at http://localhost:3000");
  });
}

startServer();
