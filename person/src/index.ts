import { Hono } from "hono";
import { createApplication } from "@tesserakit/server/app";
import { PersonCrud } from "./server/person.schema";
import { personService } from "./server/person.service";
import { personsViewRouter } from "./views/persons";

const api = createApplication({
  app: "person",
  info: {
    title: "Person API",
    version: "0.0.1",
    description: "Person management API",
  },
});

api.register("persons", PersonCrud, personService);

const app = new Hono();

app.get("/", (c) => c.redirect("/ui/persons"));
app.route("/ui", personsViewRouter);
app.route("/api", api.toHono());

const port = Number(process.env["PORT"] ?? 3000);

console.log(`\n🚀  Person Example → http://localhost:${port}\n`);
console.log(`   UI    → GET /ui/persons`);
console.log(`   REST  → GET|POST /api/persons  PATCH|DELETE /api/persons/:id`);
console.log(`   RPC   → POST /api/rpc/persons`);
console.log(`   Spec  → GET /api/openapi.json`);
console.log(`   Health → GET /api/health\n`);

export default { port, fetch: app.fetch };
