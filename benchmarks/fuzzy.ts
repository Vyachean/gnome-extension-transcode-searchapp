import GLib from "gi://GLib";
import System from "system";
import uFuzzy from "./vendor/uFuzzy.mjs";

type Query = readonly [string, string | null];
type Engine = (query: string) => number[];
const names = [
  "Firefox", "Firefox Developer Edition", "Chromium", "Google Chrome", "Brave Browser",
  "Vivaldi", "LibreWolf", "Tor Browser", "Thunderbird", "Evolution", "Geary",
  "Files", "Settings", "Software", "Terminal", "Console", "Calculator", "Calendar",
  "Contacts", "Clocks", "Maps", "Weather", "Disks", "Disk Usage Analyzer", "System Monitor",
  "Text Editor", "Document Viewer", "Image Viewer", "Loupe", "Music", "Videos", "Camera",
  "Connections", "Passwords and Keys", "Extensions", "Extension Manager", "GNOME Tweaks",
  "Flatseal", "Warehouse", "Boxes", "Virtual Machine Manager", "Remmina", "RustDesk",
  "Visual Studio Code", "GNOME Builder", "Zed", "Kate", "KDevelop", "Emacs", "Vim", "Neovim",
  "GitHub Desktop", "GitKraken", "Git Cola", "Postman", "Insomnia", "DBeaver", "SQLite Browser",
  "LibreOffice Writer", "LibreOffice Calc", "LibreOffice Impress", "LibreOffice Draw",
  "ONLYOFFICE Desktop Editors", "Obsidian", "Joplin", "MarkText", "Typora", "GIMP",
  "Inkscape", "Krita", "Blender", "Darktable", "RawTherapee", "Shotwell", "Audacity",
  "Ardour", "OBS Studio", "Kdenlive", "Shotcut", "HandBrake", "VLC", "MPV", "Spotify",
  "Rhythmbox", "Steam", "Lutris", "Bottles", "Heroic Games Launcher", "Discord", "Telegram",
  "Signal", "Element", "Slack", "Zoom", "Nextcloud", "Syncthing", "Transmission",
  "qBittorrent", "KeePassXC", "Bitwarden", "Параметры", "Калькулятор", "Файлы",
  "Монитор системы", "Текстовый редактор", "Календар", "Налаштування", "Файли",
  "Éditeur de texte", "Calculatrice", "Überwachung", "Dateien", "Einstellungen",
  "Imágenes", "Configuración", "Calendário", "Navegador", "Εικόνες", "Ρυθμίσεις",
  "Πυξίδα", "ფაილები", "კალკულატორი", "პარამეტრები", "設定", "電卓", "画像ビューア",
  "文件管理器", "计算器", "메모장", "설정", "محرر النصوص", "حاسبة", "ملفات", "𠮷野ツール",
];
const queries: readonly Query[] = [
  ["firef", "Firefox"], ["firfeox", "Firefox"], ["firefx", "Firefox"], ["xirefox", "Firefox"],
  ["firefoz", "Firefox"], ["fiirefox", "Firefox"], ["irefox", "Firefox"],
  ["thundrebird", "Thunderbird"], ["chrmoium", "Chromium"], ["chromum", "Chromium"],
  ["calcuator", "Calculator"], ["claculator", "Calculator"], ["calendaar", "Calendar"],
  ["termnal", "Terminal"], ["obs stduio", "OBS Studio"], ["visual stduio", "Visual Studio Code"],
  ["libreofice writr", "LibreOffice Writer"], ["disk usgae", "Disk Usage Analyzer"],
  ["extension mang er", null], ["vcl", "VLC"], ["vl", "VLC"], ["gimp", "GIMP"],
  ["парамтеры", "Параметры"], ["калькулятр", "Калькулятор"], ["файилы", "Файлы"],
  ["налштування", "Налаштування"], ["монитро сист", "Монитор системы"],
  ["e\u0301diteur", "Éditeur de texte"], ["calculatrce", "Calculatrice"],
  ["überwachng", "Überwachung"], ["configruación", "Configuración"],
  ["calendáro", "Calendário"], ["ρυθμίσιες", "Ρυθμίσεις"], ["ფაილბი", "ფაილები"],
  ["კალკულატროი", "კალკულატორი"], ["画像ビュアー", "画像ビューア"],
  ["文件管里器", "文件管理器"], ["メモ장", null], ["محرح النصوص", "محرر النصوص"],
  ["𠮷野ツル", "𠮷野ツール"], ["zzqxxvv", null], ["zzzzzz", null],
  ["фывафыва", null], ["不存在应用", null], ["🦊", null],
  ["", null], [" ", null],
];
const normalize = (value: string): string => value.normalize("NFC").toLowerCase().trim();
function corpus(size: number): string[] {
  // Keep all expected labels and real-name distractors. Scale with distinct synthetic app names.
  const required = [...new Set(queries.flatMap(([, target]) => target === null ? [] : [target]))];
  const pool = [...required, ...names.filter((name) => !required.includes(name))];
  const prefixes = ["Acme", "Nova", "Nimbus", "Orbit", "Atlas", "Aurora", "Open", "Pixel", "Zen", "Metro", "Studio", "Cobalt", "Solar", "Swift", "Lunar", "Prism"];
  const suffixes = ["Notes", "Archive", "Reader", "Editor", "Manager", "Viewer", "Tools", "Player", "Sync", "Browser", "Client", "Console", "Studio", "Writer", "Desk", "Monitor"];
  for (let i = pool.length; i < size; i++) {
    pool.push(`${prefixes[i % prefixes.length]} ${suffixes[Math.floor(i / prefixes.length) % suffixes.length]} ${Math.floor(i / 256) + 1}`);
  }
  const result = pool.slice(0, size);
  let seed = 41027;
  for (let i = result.length - 1; i > 0; i--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const j = seed % (i + 1);
    const left = result[i];
    const right = result[j];
    if (left !== undefined && right !== undefined) {
      result[i] = right;
      result[j] = left;
    }
  }
  return result;
}

function oneEdit(a: readonly string[], b: readonly string[], n: number): boolean {
  // OSA <= 1, specialized: one insertion, deletion, replacement, or adjacent transposition.
  if (Math.abs(a.length - n) > 1) return false;
  let i = 0;
  while (i < a.length && i < n && a[i] === b[i]) i++;
  if (i === a.length || i === n) return true;
  let x = i, y = i;
  if (a.length === n) {
    if (a[i] === b[i + 1] && a[i + 1] === b[i]) {
      x += 2; y += 2;
    } else {
      x++; y++;
    }
  } else if (a.length > n) {
    x++;
  } else {
    y++;
  }
  while (x < a.length && y < n && a[x] === b[y]) { x++; y++; }
  return x === a.length && y === n;
}
const tokenize = (value: string): string[] => normalize(value).match(/[\p{L}\p{N}\p{M}]+/gu) ?? [];
function makeOsa(haystack: string[]): Engine {
  const words = haystack.map((name) => tokenize(name).map((word) => ({ word, chars: Array.from(word) })));
  return (query) => {
    const terms = tokenize(query).map((word) => ({word, chars: Array.from(word)}));
    if (!terms.length) return [];
    const hits: {id: number; score: number}[] = [];
    for (const [id, tokens] of words.entries()) {
      let total = 0;
      for (const term of terms) {
        let best = Infinity;
        for (const token of tokens) {
          if (token.word === term.word) best = 0;
          else if (token.word.startsWith(term.word)) best = Math.min(best, 1);
          else if (term.chars.length >= 3) {
            const len = term.chars.length;
            for (const n of [len - 1, len, len + 1]) {
              if (n <= token.chars.length && oneEdit(term.chars, token.chars, n)) {
                best = Math.min(best, n === token.chars.length ? 2 : 3);
              }
            }
          }
          if (best === 0) break;
        }
        total += best;
        if (!Number.isFinite(total)) break;
      }
      if (Number.isFinite(total)) hits.push({id, score: total});
    }
    return hits.sort((a, b) => a.score - b.score || (haystack[a.id]?.length ?? 0) - (haystack[b.id]?.length ?? 0) || a.id - b.id).slice(0, 6).map(({id}) => id);
  };
}

function makeUFuzzy(haystack: string[]): Engine {
  // Documented universal Unicode config, permit errors at either end, no term permutations.
  const fuzzy = new uFuzzy({
    unicode: true,
    interSplit: "[^\\p{L}\\p{N}\\p{M}]+",
    intraSplit: null,
    interBound: "[^\\p{L}\\p{N}\\p{M}]",
    intraBound: null,
    intraChars: "[\\p{L}\\p{N}\\p{M}]",
    intraMode: 1,
    intraSlice: [0, Infinity],
    intraIns: 1,
    intraSub: 1,
    intraTrn: 1,
    intraDel: 1,
    intraRules: (term) => {
      const enabled = Array.from(term).length >= 3 ? 1 : 0;
      return {intraSlice: [0, Infinity], intraIns: enabled, intraSub: enabled, intraTrn: enabled, intraDel: enabled};
    },
  });
  return (query) => {
    if (!tokenize(query).length) return [];
    const [ids, info, order] = fuzzy.search(haystack, normalize(query), 0, haystack.length + 1);
    if (info && order) return order.slice(0, 6).flatMap((index) => info.idx[index] === undefined ? [] : [info.idx[index]]);
    return ids?.slice(0, 6) ?? [];
  };
}
const clock = (): number => GLib.get_monotonic_time() / 1000;
function rssKiB(): number {
  const [, bytes] = GLib.file_get_contents("/proc/self/status");
  return Number(new TextDecoder().decode(bytes).match(/^VmRSS:\s+(\d+)/m)?.[1] ?? 0);
}
const percentile = (samples: number[], p: number): number => samples[Math.ceil(samples.length * p) - 1] ?? 0;
const [engine, sizeText] = ARGV;
const size = Number(sizeText);
if ((engine !== "osa" && engine !== "ufuzzy") || ![100, 500, 1000].includes(size)) throw new Error("invalid arguments");
const haystack = corpus(size).map(normalize);
System.gc();
const baseRss = rssKiB();
const started = clock();
const search = engine === "osa" ? makeOsa(haystack) : makeUFuzzy(haystack);
const initMs = clock() - started;
System.gc();
const readyRss = rssKiB();
let top1 = 0, top6 = 0, positives = 0, falsePositives = 0, negatives = 0;
const misses: string[] = [];
for (const [query, target] of queries) {
  const results = search(query).flatMap((id) => haystack[id] === undefined ? [] : [haystack[id]]);
  if (target === null) {
    negatives++;
    if (results.length > 0) { falsePositives++; misses.push(`NEG ${query}: ${results.join(",")}`); }
  } else {
    positives++;
    const expected = normalize(target);
    if (results[0] === expected) top1++;
    if (results.includes(expected)) top6++;
    else misses.push(`MISS ${query}: ${expected} -> ${results.join(",")}`);
  }
}
for (let pass = 0; pass < 8; pass++) for (const [q] of queries) search(q);
const samples: number[] = [];
let checksum = 0;
for (let pass = 0; pass < 20; pass++) {
  for (const [q] of queries) {
    const start = clock();
    checksum += search(q).length;
    samples.push(clock() - start);
  }
}
samples.sort((a, b) => a - b);
System.gc();
print(JSON.stringify({engine, size, initMs, baseRssKiB: baseRss, readyRssKiB: readyRss, finalRssKiB: rssKiB(), samples: samples.length, medianMs: percentile(samples, .5), p95Ms: percentile(samples, .95), p99Ms: percentile(samples, .99), maxMs: samples.at(-1), top1, top6, positives, falsePositives, negatives, checksum, misses}));
