import { httpRouter } from "convex/server";
import { syncHttp } from "./builderSync";

const http = httpRouter();

http.route({
  path: "/builder/sync",
  method: "POST",
  handler: syncHttp,
});

http.route({
  path: "/health",
  method: "GET",
  handler: async () =>
    Response.json({
      ok: true,
      service: "dotcache-builder",
    }),
});

export default http;
