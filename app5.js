"use strict";

const express = require("express");
const app = express();

app.set('view engine', 'ejs');
app.set('views', __dirname + '/views');
app.use(express.urlencoded({ extended: true }));
app.use("/public", express.static(__dirname + "/public"));

let station = [
  { id:1, code:"JE01", name:"東京駅"},
  { id:2, code:"JE02", name:"八丁堀駅"},
  { id:3, code:"JE03", name:"越中島駅"},
  { id:4, code:"JE04", name:"潮見駅"},
  { id:5, code:"JE05", name:"新木場駅"},
  { id:6, code:"JE06", name:"葛西臨海公園駅"},
  { id:7, code:"JE07", name:"舞浜駅"},
  { id:8, code:"JE08", name:"新浦安駅"},
  { id:9, code:"JE09", name:"市川塩浜駅"},
  { id:10, code:"JE10", name:"二俣新町駅"},
  { id:11, code:"JE11", name:"南船橋駅"},
  { id:12, code:"JE12", name:"新習志野駅"},
  { id:13, code:"JE13", name:"幕張豊砂駅"},
  { id:14, code:"JE14", name:"海浜幕張駅"},
];

app.get("/keiyo", (req, res) => {
  // 本来ならここにDBとのやり取りが入る
  res.render('db2', { data: station });
});

app.get("/keiyo_add", (req, res) => {
  const id = Number(req.query.id);
  const code = req.query.code;
  const name = req.query.name;

  station.push({ id, code, name });
  res.redirect("/public/keiyo_add.html");
});

const station2 = [
  { id: 1, code: "JE01", name: "東京駅", change: "総武本線，中央線，etc", passengers: 403831, distance: 0 },
  { id: 2, code: "JE02", name: "八丁堀駅", change: "日比谷線", passengers: 31071, distance: 1.2 },
  { id: 3, code: "JE05", name: "新木場駅", change: "有楽町線，りんかい線", passengers: 67206, distance: 7.4 },
  { id: 4, code: "JE07", name: "舞浜駅", change: "舞浜リゾートライン", passengers: 76156, distance: 12.7 },
  { id: 5, code: "JE12", name: "新習志野駅", change: "", passengers: 11655, distance: 28.3 },
  { id: 6, code: "JE17", name: "千葉みなと駅", change: "千葉都市モノレール", passengers: 16602, distance: 39.0 },
  { id: 7, code: "JE18", name: "蘇我駅", change: "内房線，外房線", passengers: 31328, distance: 43.0 },
];

let nextStationId = Math.max(...station2.map(row => row.id)) + 1;

// パスの番号は配列の添字。登録時のIDとは区別して扱う。
app.param("number", (req, res, next, value) => {
  const number = Number(value);
  if (!/^\d+$/.test(value) || !Number.isSafeInteger(number) || !station2[number]) {
    return res.status(404).send("指定された駅が見つかりません。");
  }
  next();
});

function validateStation(req, res, next) {
  const { code, name, change = "", passengers, distance } = req.body;
  if (typeof code !== "string" || !code.trim() ||
      typeof name !== "string" || !name.trim() ||
      typeof change !== "string" ||
      typeof passengers !== "string" || !passengers.trim() ||
      typeof distance !== "string" || !distance.trim()) {
    return res.status(400).send("駅コード、駅名、乗車人員、距離を正しく入力してください。");
  }

  const passengerCount = Number(passengers);
  const distanceFromTokyo = Number(distance);
  if (!Number.isSafeInteger(passengerCount) || passengerCount < 0 ||
      !Number.isFinite(distanceFromTokyo) || distanceFromTokyo < 0) {
    return res.status(400).send("乗車人員は0以上の整数、距離は0以上の数値を入力してください。");
  }

  res.locals.stationInput = {
    code: code.trim(),
    name: name.trim(),
    change: change.trim(),
    passengers: passengerCount,
    distance: distanceFromTokyo
  };
  next();
}

// 一覧
app.get("/keiyo2", (req, res) => {
  res.render("keiyo2", { data: station2 });
});

// Create。固定のURLを /keiyo2/:number より先に定義する。
app.get("/keiyo2/create", (req, res) => {
  res.redirect("/public/keiyo2_new.html");
});

app.post(["/keiyo2", "/keiyo2_add"], validateStation, (req, res) => {
  station2.push({ id: nextStationId, ...res.locals.stationInput });
  nextStationId += 1;
  res.redirect(303, "/keiyo2");
});

// Read
app.get("/keiyo2/:number", (req, res) => {
  const number = Number(req.params.number);
  res.render("keiyo2_detail", { id: number, data: station2[number] });
});

// Edit / Update
app.get("/keiyo2/edit/:number", (req, res) => {
  const number = Number(req.params.number);
  res.render("keiyo2_edit", { id: number, data: station2[number] });
});

app.post("/keiyo2/update/:number", validateStation, (req, res) => {
  const number = Number(req.params.number);
  Object.assign(station2[number], res.locals.stationInput);
  res.redirect(303, "/keiyo2");
});

// Delete。GETで確認画面を表示し、POSTで削除する。
app.get("/keiyo2/delete/:number", (req, res) => {
  const number = Number(req.params.number);
  res.render("keiyo2_delete", { id: number, data: station2[number] });
});

app.post("/keiyo2/delete/:number", (req, res) => {
  station2.splice(Number(req.params.number), 1);
  res.redirect(303, "/keiyo2");
});

const songs = [
  { id: 1, title: "共犯", scene: "盛り上がりたい時" },
  { id: 2, title: "ア・ポステリオリ", scene: "ムカついた時" },
  { id: 3, title: "うブ", scene: "ぶち上がりたい時" }
];

app.get("/song_add", (req, res) => {
  const title = req.query.title;
  const scene = req.query.scene;

  if (typeof title !== "string" || !title.trim() ||
      typeof scene !== "string" || !scene.trim()) {
    return res.status(400).send("曲名と聴きたい場面を入力してください．");
  }

  const id = songs.length + 1;
  songs.push({ id, title: title.trim(), scene: scene.trim() });
  res.redirect("/songs");
});

app.get("/songs", (req, res) => {
  res.render("songs", { data: songs });
});

app.get("/hello1", (req, res) => {
  const message1 = "Hello world";
  const message2 = "Bon jour";
  res.render('show', { greet1:message1, greet2:message2});
});

app.get("/hello2", (req, res) => {
  res.render('show', { greet1:"Hello world", greet2:"Bon jour"});
});

app.get("/icon", (req, res) => {
  res.render('icon', { filename:"./public/Apple_logo_black.svg", alt:"Apple Logo"});
});

app.get("/omikuji1", (req, res) => {
  const num = Math.floor( Math.random() * 6 + 1 );
  let luck = '';
  if( num==1 ) luck = '大吉';
  else if( num==2 ) luck = '中吉';

  res.send( '今日の運勢は' + luck + 'です' );
});

app.get("/omikuji2", (req, res) => {
  const num = Math.floor( Math.random() * 6 + 1 );
  let luck = '';
  if( num==1 ) luck = '大吉';
  else if( num==2 ) luck = '中吉';

  res.render( 'omikuji2', {result:luck} );
});

app.get("/janken", (req, res) => {
  let hand = req.query.hand;
  let win = Number( req.query.win );
  let total = Number( req.query.total );
  console.log( {hand, win, total});
  const num = Math.floor( Math.random() * 3 + 1 );
  let cpu = '';
  let judgement = '';
  if( num==1 ) cpu = 'グー';
  else if( num==2 ) cpu = 'チョキ';
  else cpu = 'パー';
  // ここに勝敗の判定を入れる
  // 以下の数行は人間の勝ちの場合の処理なので，
  // 判定に沿ってあいこと負けの処理を追加する
  judgement = '勝ち';
  win += 1;
  total += 1;
  const display = {
    your: hand,
    cpu: cpu,
    judgement: judgement,
    win: win,
    total: total
  }
  res.render( 'janken', display );
});

app.listen(8080, () => console.log("Example app listening on port 8080!"));
