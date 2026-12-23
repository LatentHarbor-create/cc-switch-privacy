#!/usr/bin/env node
/**
 * Traditional Chinese wording.
 *
 * Upstream writes zh-TW next to Simplified Chinese, so mainland terms slip in.
 * This script
 *   1. replaces them in src/i18n/locales/zh-TW.json with the terms used in Taiwan,
 *   2. derives zh-HK.json from zh-TW.json with the terms used in Hong Kong,
 *   3. does the same for the backend messages (backendMessages.zh-TW/zh-HK.json).
 *
 *   node scripts/locale-zh.mjs          rewrite the files
 *   node scripts/locale-zh.mjs --check  exit 1 if anything is left to do
 *
 * Edit zh-TW.json by hand; never edit the zh-HK files.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const I18N = path.join(ROOT, "src/i18n");
const check = process.argv.includes("--check");

/** Mainland term -> Taiwan term, applied from top to bottom. */
const TAIWAN = [
  [/^通用$/, "一般"],
  ["本地", "本機"],
  ["倉庫", "儲存庫"],
  ["列表", "清單"],
  ["點擊", "點選"],
  ["IP 檢測", "IP 檢查"],
  ["檢測連通", "測試連線"],
  ["檢測", "偵測"],
  ["打開", "開啟"],
  ["保存", "儲存"],
  ["供應商配置", "供應商設定"],
  ["配置", "設定"],
  ["會話歷史", "對話紀錄"],
  ["會話", "對話"],
  ["報錯", "出錯"],
  ["中轉站", "轉接站"],
  ["中轉", "轉接"],
  ["上游錯誤兜底仍會保留", "上游錯誤的備援處理仍會保留"],
  ["兜底", "備援"],
  ["模型登錄表", "模型對照表"],
  ["登錄表", "對照表"],
  ["閾值", "門檻值"],
  ["標識 (唯一)", "識別碼（唯一）"],
  ["標識", "識別碼"],
  ["雲端服務商", "雲端服務供應商"],
  [/^服務商$/, "服務供應商"],
  ["常見服務商", "常見的服務供應商"],
  ["服務商", "服務供應商"],
  ["已歸檔為按日彙總", "已彙整為每日統計"],
  ["歸檔", "封存"],
  ["套餐", "方案"],
  ["和懸停系統匣", "和把游標移到系統匣圖示上"],
  ["懸停", "游標停留"],
  ["客戶端", "用戶端"],
  ["其他程序", "其他程式"],
  ["協議", "協定"],
  ["回退至", "退回到"],
  ["回退", "退回"],
  ["憑據", "憑證"],
  ["當前時刻", "目前時間"],
  ["當前", "目前"],
  ["拉取", "取得"],
  ["檔位", "等級"],
  ["對接", "串接"],
  ["不上報", "不回報"],
  ["僅上報", "僅回報"],
  ["上報", "回報"],
  ["接入方式", "連接方式"],
  ["設定檔接入", "設定檔連接"],
  ["）接入。", "）連接。"],
  ["已接入", "已連接"],
  ["未接入", "未連接"],
  ["用戶端接入", "用戶端接上"],
  [/顯示名(?!稱)/g, "顯示名稱"],
  ["聲明", "宣告"],
  ["映射", "對應"],
  ["彈出什麼", "顯示什麼"],
  ["請求走本機路由", "請求經過本機路由"],
  ["供應商識別碼走", "供應商識別碼處理"],
  ["按需選擇", "依需要選擇"],
  ["按小時曲線", "每小時曲線"],
  [
    /按(?=佇列|模型|上游|原來|時間|對話自己|優先順序|名稱|應用自己|日誌|備份)/g,
    "依",
  ],
  ["順序依次", "順序依序"],
  ["依次", "依序"],
  ["地址", "位址"],
  ["非法", "不合法"],
  ["回滾", "復原"],
  ["生成", "產生"],
  ["身份", "身分"],
  ["自定義", "自訂"],
  ["證書", "憑證"],
  ["賬", "帳"],
  [/(?<!網)域名/g, "網域"],
  ["不匹配", "不相符"],
  ["匹配", "符合"],
  ["事務", "交易"],
  ["異常退出", "異常結束"],
  [/終端(?!機)/g, "終端機"],
  ["缺省", "預設"],
  ["重覆", "重複"],
  ["設定檔案", "設定檔"],
  ["鑰匙串", "鑰匙圈"],
  ["聯動", "連動"],
  ["聯網", "連網"],
  ["逐個", "逐一"],
  ["“", "「"],
  ["”", "」"],
];

/** Taiwan term -> Hong Kong term, applied from top to bottom. */
const HONG_KONG = [
  ["網際網路", "互聯網"],
  ["網域名稱", "域名"],
  ["網路", "網絡"],
  ["軟體", "軟件"],
  ["硬體", "硬件"],
  ["資料庫", "數據庫"],
  ["程式設計", "編程"],
  ["專案", "項目"],
  ["智慧", "智能"],
  ["品質", "質素"],
  ["使用者", "用戶"],
  ["金鑰", "密鑰"],
  ["帳號", "帳戶"],
  ["外掛", "插件"],
  ["行動裝置", "流動裝置"],
  ["行動版", "流動版"],
  ["列印", "打印"],
  ["最佳化", "優化"],
  ["剪貼簿", "剪貼板"],
  ["電子郵件", "電郵"],
  ["信箱", "電郵"],
  ["身分", "身份"],
  ["計畫", "計劃"],
  ["隱私", "私隱"],
  ["幣別", "貨幣"],
  ["點選", "點擊"],
  ["紀錄", "記錄"],
  [/(?<![顯名原巨編合專])著(?![名作])/g, "着"],
];

const apply = (rules, text) =>
  rules.reduce((out, [from, to]) => out.replaceAll(...pair(from, to)), text);
const pair = (from, to) =>
  from instanceof RegExp && !from.global
    ? [new RegExp(from.source, `${from.flags}g`), to]
    : [from, to];

const mapStrings = (value, convert) =>
  typeof value === "string"
    ? convert(value)
    : Array.isArray(value)
      ? value.map((item) => mapStrings(item, convert))
      : Object.fromEntries(
          Object.entries(value).map(([key, item]) => [
            key,
            mapStrings(item, convert),
          ]),
        );

const readJson = (file) => JSON.parse(fs.readFileSync(file, "utf8"));
let changed = 0;
function write(file, data) {
  const text = JSON.stringify(data, null, 2) + "\n";
  const current = fs.existsSync(file)
    ? fs.readFileSync(file, "utf8").replaceAll("\r\n", "\n")
    : "";
  if (current === text) return;
  changed += 1;
  const rel = path.relative(ROOT, file);
  if (check) console.error(`needs update: ${rel}`);
  else {
    fs.writeFileSync(file, text);
    console.log(`updated ${rel}`);
  }
}

for (const [taiwan, hongKong] of [
  ["locales/zh-TW.json", "locales/zh-HK.json"],
  ["backendMessages.zh-TW.json", "backendMessages.zh-HK.json"],
]) {
  const file = path.join(I18N, taiwan);
  if (!fs.existsSync(file)) continue;
  const fixed = mapStrings(readJson(file), (text) => apply(TAIWAN, text));
  write(file, fixed);
  write(
    path.join(I18N, hongKong),
    mapStrings(fixed, (text) => apply(HONG_KONG, text)),
  );
}
console.log(`${changed} file(s)`);
if (check && changed) process.exit(1);
