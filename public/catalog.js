"use strict";

function showErrors(messages) {
  const container = document.querySelector("#catalog-errors");
  container.replaceChildren();
  const list = document.createElement("ul");
  for (const message of messages) {
    const item = document.createElement("li");
    item.textContent = message;
    list.append(item);
  }
  container.append(list);
}

async function readRecord() {
  const table = document.querySelector("[data-catalog-list], [data-catalog-detail]");
  if (!table) return;

  try {
    const resource = table.dataset.catalogList || table.dataset.catalogDetail;
    const response = await fetch("/api" + resource);
    if (!response.ok) throw new Error("データを取得できませんでした。");
    const data = await response.json();

    if (table.dataset.catalogList) {
      const columns = JSON.parse(table.dataset.columns);
      const rows = document.createDocumentFragment();
      for (const record of data) {
        const row = document.createElement("tr");
        const id = document.createElement("td");
        id.textContent = record.id;
        row.append(id);
        for (const field of columns) {
          const cell = document.createElement("td");
          if (field.name === table.dataset.nameField) {
            const link = document.createElement("a");
            link.href = table.dataset.catalogList + "/" + record.id;
            link.textContent = record[field.name];
            cell.append(link);
          } else {
            cell.textContent = record[field.name];
          }
          row.append(cell);
        }
        rows.append(row);
      }
      table.querySelector("tbody").replaceChildren(rows);
      const empty = document.querySelector("#empty-message");
      if (empty && data.length) empty.remove();
    } else {
      for (const cell of table.querySelectorAll("[data-record-field]")) {
        cell.textContent = data[cell.dataset.recordField] || "なし";
      }
      document.querySelector("[data-record-name]").textContent = data[table.dataset.nameField];
    }
  } catch (error) {
    showErrors(["データを取得できませんでした。ページを再読み込みしてください。"]);
  }
}

const form = document.querySelector("form[data-api-url]");
if (form) {
  form.addEventListener("submit", async event => {
    event.preventDefault();
    const button = form.querySelector("button[type=submit]");
    button.disabled = true;
    document.querySelector("#catalog-errors").replaceChildren();

    try {
      const options = { method: form.dataset.apiMethod };
      if (options.method !== "DELETE") {
        options.headers = { "Content-Type": "application/json" };
        options.body = JSON.stringify(Object.fromEntries(new FormData(form)));
      }
      const response = await fetch(form.dataset.apiUrl, options);
      if (!response.ok) {
        const data = await response.json();
        showErrors(data.errors || [data.error || "保存できませんでした。"]);
        return;
      }
      if (options.method === "DELETE") {
        window.location.assign(form.dataset.returnUrl);
      } else {
        const record = await response.json();
        window.location.assign(form.dataset.returnUrl + "/" + record.id);
      }
    } catch (error) {
      showErrors(["通信に失敗しました。ページを再読み込みして状態を確認してください。"]);
    } finally {
      button.disabled = false;
    }
  });
}

readRecord();
