/**
 * @module views/persons/persons.router
 * @description Hono router for the Persons view.
 *
 * Routes:
 *   GET /persons                    — SSR list page
 *   GET /persons/styles/persons.css — static styles
 */

import { Hono } from "hono";
import { getDescriptor, listPersons } from "./persons.service";
import { renderPersonsPage } from "./persons.page";

const css = await Bun.file(
  new URL("./persons.styles.css", import.meta.url),
).text();

export const personsViewRouter = new Hono();

personsViewRouter.get("/persons/styles/persons.css", (c) =>
  c.body(css, 200, { "Content-Type": "text/css; charset=utf-8" }),
);

personsViewRouter.get("/persons", async (c) => {
  const descriptor = getDescriptor();
  const persons = await listPersons().catch((e) => {
    console.error("[persons.router] listPersons failed:", e);
    return [];
  });
  return c.html(renderPersonsPage(descriptor, persons));
});
