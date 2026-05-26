/**
 * @module views/persons/persons.page
 * @description Server-side HTML template for the Persons list view.
 *
 * Renders a fully static HTML page (no JS framework needed). The descriptor
 * and initial data are embedded as JSON in a `<script>` tag so the
 * client-side script can use them without an extra round-trip.
 */

import type {
  EntityViewDescriptor,
  ColumnDescriptor,
} from "@tesserakit/core/schema";
import type { Person } from "../../server/person.schema";

const esc = (v: unknown): string =>
  String(v ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const inputType = (formatter: ColumnDescriptor["formatter"]) => {
  if (formatter === "number") return "number";
  if (formatter === "date") return "date";
  return "text";
};

const renderRow = (person: Person, columns: ColumnDescriptor[]): string => `
  <tr data-id="${esc(person.id)}">
    ${columns
      .filter((c) => !c.hidden)
      .map(
        (c) => `
      <td>
        <span class="display-val">${esc((person as Record<string, unknown>)[c.field])}</span>
        <input
          class="edit-input"
          style="display:none"
          type="${inputType(c.formatter)}"
          data-field="${esc(c.field)}"
          value="${esc((person as Record<string, unknown>)[c.field])}"
        />
      </td>`,
      )
      .join("")}
    <td>
      <div class="actions">
        <button class="btn-edit" onclick="startEdit(this)">Edit</button>
        <button class="btn-save" style="display:none" onclick="saveEdit(this)">Save</button>
        <button class="btn-cancel" style="display:none" onclick="cancelEdit(this)">Cancel</button>
        <button class="btn-delete" onclick="deletePerson(this)">Delete</button>
      </div>
    </td>
  </tr>`;

const renderAddFormFields = (columns: ColumnDescriptor[]): string =>
  columns
    .filter((c) => !c.hidden)
    .map(
      (c) => `
    <div class="field">
      <label for="add-${esc(c.field)}">${esc(c.label)}</label>
      <input
        id="add-${esc(c.field)}"
        name="${esc(c.field)}"
        type="${inputType(c.formatter)}"
        placeholder="${esc(c.label)}"
        ${c.field === "firstName" || c.field === "lastName" || c.field === "email" ? "required" : ""}
      />
    </div>`,
    )
    .join("");

export const renderPersonsPage = (
  descriptor: EntityViewDescriptor,
  persons: Person[],
): string => {
  const columns = descriptor.views.table.columns;
  const visibleColumns = columns.filter((c) => !c.hidden);
  const initialState = JSON.stringify({ descriptor, persons });

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Persons — TesseraKit Example</title>
  <link rel="stylesheet" href="/ui/persons/styles/persons.css" />
</head>
<body>
  <header>
    <h1>Persons</h1>
    <span>TesseraKit example</span>
  </header>

  <div class="card">
    <table>
      <thead>
        <tr>
          ${visibleColumns.map((c) => `<th>${esc(c.label)}</th>`).join("\n          ")}
          <th>Actions</th>
        </tr>
      </thead>
      <tbody id="person-rows">
        ${
          persons.length
            ? persons.map((p) => renderRow(p, columns)).join("")
            : `<tr><td colspan="${visibleColumns.length + 1}" class="empty">No persons yet. Add one below.</td></tr>`
        }
      </tbody>
    </table>
  </div>

  <div class="add-section">
    <h2>Add person</h2>
    <form class="add-form" id="add-form" onsubmit="addPerson(event)">
      ${renderAddFormFields(columns)}
      <button type="submit" class="btn-add">Add</button>
    </form>
  </div>

  <div id="toast"></div>

  <script>
    const __STATE__ = ${initialState};
    const descriptor = __STATE__.descriptor;
    const API = '/api/persons';

    /* ── Toast ── */
    function toast(msg, ok = true) {
      const el = document.getElementById('toast');
      el.textContent = msg;
      el.style.background = ok ? '#333' : '#c62828';
      el.classList.add('show');
      setTimeout(() => el.classList.remove('show'), 2500);
    }

    /* ── Render table ── */
    function renderRows(persons) {
      const tbody = document.getElementById('person-rows');
      const cols = descriptor.views.table.columns.filter(c => !c.hidden);
      if (!persons.length) {
        tbody.innerHTML = '<tr><td colspan="${visibleColumns.length + 1}" class="empty">No persons yet.</td></tr>';
        return;
      }
      tbody.innerHTML = persons.map(p => {
        const cells = cols.map(c => {
          const val = p[c.field] ?? '';
          const type = c.formatter === 'number' ? 'number' : c.formatter === 'date' ? 'date' : 'text';
          return \`<td>
            <span class="display-val">\${esc(val)}</span>
            <input class="edit-input" style="display:none" type="\${type}" data-field="\${c.field}" value="\${esc(val)}" />
          </td>\`;
        }).join('');
        return \`<tr data-id="\${p.id}">
          \${cells}
          <td>
            <div class="actions">
              <button class="btn-edit" onclick="startEdit(this)">Edit</button>
              <button class="btn-save" style="display:none" onclick="saveEdit(this)">Save</button>
              <button class="btn-cancel" style="display:none" onclick="cancelEdit(this)">Cancel</button>
              <button class="btn-delete" onclick="deletePerson(this)">Delete</button>
            </div>
          </td>
        </tr>\`;
      }).join('');
    }

    function esc(v) {
      return String(v ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
    }

    /* ── Refresh list ── */
    async function refresh() {
      const res = await fetch(API);
      if (!res.ok) return;
      const json = await res.json();
      renderRows(json.data ?? json);
    }

    /* ── Add ── */
    async function addPerson(e) {
      e.preventDefault();
      const form = e.target;
      const body = {};
      new FormData(form).forEach((v, k) => { if (v) body[k] = k === 'age' ? Number(v) : v; });
      const res = await fetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (res.ok) { form.reset(); toast('Person added'); refresh(); }
      else { const err = await res.json().catch(() => ({})); toast(err.message ?? 'Error adding person', false); }
    }

    /* ── Edit ── */
    function startEdit(btn) {
      const row = btn.closest('tr');
      row.querySelectorAll('.display-val').forEach(el => el.style.display = 'none');
      row.querySelectorAll('.edit-input').forEach(el => el.style.display = '');
      btn.style.display = 'none';
      row.querySelector('.btn-save').style.display = '';
      row.querySelector('.btn-cancel').style.display = '';
      row.querySelector('.btn-delete').style.display = 'none';
    }

    function cancelEdit(btn) {
      const row = btn.closest('tr');
      row.querySelectorAll('.display-val').forEach(el => el.style.display = '');
      row.querySelectorAll('.edit-input').forEach(el => el.style.display = 'none');
      btn.style.display = 'none';
      row.querySelector('.btn-save').style.display = 'none';
      row.querySelector('.btn-edit').style.display = '';
      row.querySelector('.btn-delete').style.display = '';
    }

    async function saveEdit(btn) {
      const row = btn.closest('tr');
      const id = row.dataset.id;
      const body = {};
      row.querySelectorAll('.edit-input').forEach(input => {
        const val = input.value.trim();
        if (val) body[input.dataset.field] = input.dataset.field === 'age' ? Number(val) : val;
      });
      const res = await fetch(\`\${API}/\${id}\`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (res.ok) { toast('Saved'); refresh(); }
      else { const err = await res.json().catch(() => ({})); toast(err.message ?? 'Error saving', false); }
    }

    /* ── Delete ── */
    async function deletePerson(btn) {
      const id = btn.closest('tr').dataset.id;
      if (!confirm('Delete this person?')) return;
      const res = await fetch(\`\${API}/\${id}\`, { method: 'DELETE' });
      if (res.ok) { toast('Deleted'); refresh(); }
      else toast('Error deleting', false);
    }
  </script>
</body>
</html>`;
};
