import Fastify from "fastify";
import { httpServerHandler } from "cloudflare:node";
import registerApp from "../app.js";

// Workers allows the router's code generation only during module initialization.
// Plugin timers cannot run at startup, so disable Avvio's timeout here.
const app = Fastify({ logger: { level: "error" }, pluginTimeout: 0 });
app.register(registerApp);
await app.listen({ port: 3000 });

export default httpServerHandler({ port: 3000 });
