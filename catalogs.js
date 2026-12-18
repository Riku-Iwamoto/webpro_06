"use strict";

const express = require("express");

// 初期データの参照元は report-design.md に記載する。
const catalogs = [
  {
    base: "/songs",
    title: "Mrs. GREEN APPLEの曲リスト",
    item: "曲",
    nameField: "title",
    columns: ["title", "scene", "releaseDate", "album"],
    fields: [
      { name: "title", label: "曲名", type: "text", required: true },
      { name: "scene", label: "聴きたい場面", type: "text", required: true },
      { name: "releaseDate", label: "リリース日", type: "date", required: false },
      { name: "album", label: "収録アルバム", type: "text", required: false },
      { name: "note", label: "おすすめの理由・メモ", type: "textarea", required: false }
    ],
    records: [
      { id: 1, title: "共犯", scene: "盛り上がりたい時", releaseDate: "2026-09-29", album: "POPS", note: "" },
      { id: 2, title: "ア・ポステリオリ", scene: "ムカついた時", releaseDate: "2026-09-29", album: "POPS", note: "" },
      { id: 3, title: "うブ", scene: "ぶち上がりたい時", releaseDate: "2017-01-11", album: "Mrs. GREEN APPLE", note: "" }
    ]
  },
  {
    base: "/attractions",
    title: "ディズニーのアトラクション一覧",
    item: "アトラクション",
    nameField: "name",
    columns: ["name", "type"],
    fields: [
      { name: "name", label: "アトラクション名", type: "text", required: true },
      { name: "capacity", label: "収容人数（人）", type: "number", min: 1, required: true },
      { name: "openedOn", label: "開業日", type: "date", required: true },
      { name: "type", label: "タイプ", type: "text", required: true },
      { name: "requirements", label: "利用条件（身長など）", type: "textarea", required: false, defaultValue: "なし" }
    ],
    records: [
      { id: 1, name: "ビッグサンダー・マウンテン", capacity: 30, openedOn: "1987-07-04", type: "ライド（ローラーコースター）", requirements: "身長102cm以上。1人で座り、安定した姿勢を保てること。" },
      { id: 2, name: "プーさんのハニーハント", capacity: 5, openedOn: "2000-09-01", type: "ライド", requirements: "1人で座り、安定した姿勢を保てること。" }
    ]
  },
  {
    base: "/players",
    title: "サッカー日本代表の選手一覧",
    item: "選手",
    nameField: "name",
    columns: ["name", "position", "club"],
    fields: [
      { name: "name", label: "選手名", type: "text", required: true },
      { name: "birthDate", label: "生年月日", type: "date", required: true },
      { name: "position", label: "ポジション", type: "text", required: true },
      { name: "club", label: "所属クラブ", type: "text", required: true },
      { name: "characteristics", label: "選手の特徴", type: "textarea", required: true }
    ],
    records: [
      { id: 1, name: "久保 建英", birthDate: "2001-06-04", position: "MF/FW", club: "レアル・ソシエダ", characteristics: "細かなボールタッチとドリブル突破を生かして攻撃する。" },
      { id: 2, name: "堂安 律", birthDate: "1998-06-16", position: "MF/FW", club: "アイントラハト・フランクフルト", characteristics: "当たりの強さを生かした突破と左足のシュートが特徴。" }
    ]
  }
];

function validateRecord(fields, body) {
  const values = {};
  const errors = [];
  const input = body && typeof body === "object" ? body : {};

  for (const field of fields) {
    const raw = input[field.name];
    if (raw !== undefined && typeof raw !== "string" &&
        !(field.type === "number" && typeof raw === "number")) {
      values[field.name] = "";
      errors.push(field.label + "を正しく入力してください。");
      continue;
    }

    const value = String(raw ?? "").trim();
    values[field.name] = value;
    if (!value) {
      if (field.required) errors.push(field.label + "を入力してください。");
      else values[field.name] = field.defaultValue ?? "";
      continue;
    }

    if (field.type === "number") {
      const number = Number(value);
      if (!Number.isSafeInteger(number) || number < field.min) {
        errors.push(field.label + "は" + field.min + "以上の整数で入力してください。");
      } else {
        values[field.name] = number;
      }
    }

    if (field.type === "date") {
      const date = new Date(value + "T00:00:00Z");
      if (!/^\d{4}-\d{2}-\d{2}$/.test(value) ||
          Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) {
        errors.push(field.label + "を実在する日付（YYYY-MM-DD）で入力してください。");
      }
    }
  }

  return { values, errors };
}

function registerCatalog(app, catalog) {
  const records = catalog.records;
  let nextId = Math.max(0, ...records.map(record => record.id)) + 1;
  const pages = express.Router();
  const api = express.Router();
  const columns = catalog.columns.map(name => catalog.fields.find(field => field.name === name));
  const context = { catalog, columns };

  function createRecord(values) {
    const record = { id: nextId, ...values };
    nextId += 1;
    records.push(record);
    return record;
  }

  function findRecord(req, res, next, value) {
    const id = Number(value);
    const record = records.find(row => row.id === id);
    if (!/^\d+$/.test(value) || !Number.isSafeInteger(id) || !record) {
      if (req.baseUrl.startsWith("/api/")) {
        return res.status(404).json({ error: "指定されたデータが見つかりません。" });
      }
      return res.status(404).send("指定されたデータが見つかりません。");
    }
    res.locals.record = record;
    next();
  }

  pages.param("id", findRecord);
  api.param("id", findRecord);

  pages.get("/", (req, res) => {
    res.render("catalog_list", { ...context, data: records });
  });

  // 固定パス /new を /:id より先に登録する。
  pages.get("/new", (req, res) => {
    res.render("catalog_form", { ...context, record: {}, errors: [], editing: false });
  });

  pages.post("/", (req, res) => {
    const { values, errors } = validateRecord(catalog.fields, req.body);
    if (errors.length) {
      return res.status(400).render("catalog_form", { ...context, record: values, errors, editing: false });
    }
    const record = createRecord(values);
    res.redirect(303, catalog.base + "/" + record.id);
  });

  pages.get("/:id", (req, res) => {
    res.render("catalog_detail", { ...context, record: res.locals.record });
  });

  pages.get("/:id/edit", (req, res) => {
    res.render("catalog_form", { ...context, record: res.locals.record, errors: [], editing: true });
  });

  pages.post("/:id/edit", (req, res) => {
    const record = res.locals.record;
    const { values, errors } = validateRecord(catalog.fields, req.body);
    if (errors.length) {
      return res.status(400).render("catalog_form", { ...context, record: { ...values, id: record.id }, errors, editing: true });
    }
    Object.assign(record, values);
    res.redirect(303, catalog.base + "/" + record.id);
  });

  pages.get("/:id/delete", (req, res) => {
    res.render("catalog_delete", { ...context, record: res.locals.record });
  });

  pages.post("/:id/delete", (req, res) => {
    records.splice(records.indexOf(res.locals.record), 1);
    res.redirect(303, catalog.base);
  });

  api.get("/", (req, res) => res.json(records));
  api.get("/:id", (req, res) => res.json(res.locals.record));

  api.post("/", (req, res) => {
    const { values, errors } = validateRecord(catalog.fields, req.body);
    if (errors.length) return res.status(400).json({ errors });
    const record = createRecord(values);
    res.status(201).location("/api" + catalog.base + "/" + record.id).json(record);
  });

  api.put("/:id", (req, res) => {
    const { values, errors } = validateRecord(catalog.fields, req.body);
    if (errors.length) return res.status(400).json({ errors });
    Object.assign(res.locals.record, values);
    res.json(res.locals.record);
  });

  api.delete("/:id", (req, res) => {
    records.splice(records.indexOf(res.locals.record), 1);
    res.sendStatus(204);
  });

  app.use(catalog.base, pages);
  app.use("/api" + catalog.base, api);

  // 以前の曲追加URLも、同じデータと採番処理を使用する。
  if (catalog.base === "/songs") {
    app.get("/song_add", (req, res) => {
      const { values, errors } = validateRecord(catalog.fields, req.query);
      if (errors.length) return res.status(400).send(errors.join("\n"));
      createRecord(values);
      res.redirect("/songs");
    });
  }
}

module.exports = function registerCatalogs(app) {
  app.use(express.json());
  for (const catalog of catalogs) registerCatalog(app, catalog);
};
