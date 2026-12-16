// データ読み書き・初期化・コード変換

const STUDENT_COUNT = 10;
const SLOT_COUNT = 5;
const MAX_ITEMS = SLOT_COUNT;
// 初期データを変えたときにこの番号を上げると、保存済みの持ち物・記録が一度だけ新しい初期データに置き換わる
const DATA_VERSION = 4;

// 生徒IDと持ち物枠からコード番号（数値）を求める
function pairToCode(studentId, slot) {
  return (studentId - 1) * SLOT_COUNT + slot;
}

// コード番号から生徒IDと持ち物枠を求める
function codeToPair(code) {
  return {
    studentId: Math.floor((code - 1) / SLOT_COUNT) + 1,
    slot: ((code - 1) % SLOT_COUNT) + 1
  };
}

// LocalStorage から JSON を読む（壊れていたら null）
function loadStored(key) {
  try {
    const text = localStorage.getItem(key);
    if (text === null) { return null; }
    return JSON.parse(text);
  } catch (e) {
    return null;
  }
}

// LocalStorage に JSON を保存する
function saveStored(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    // 保存できない環境では何もしない
  }
}

// JSON ファイルを fetch で読む
function fetchJson(path) {
  return fetch(path).then(function (res) {
    if (!res.ok) { throw new Error('fetch failed'); }
    return res.json();
  });
}

// 生徒一覧を読み込む
function loadStudents() {
  return fetchJson('data/students.json');
}

// items が正しい形式か確認する
function isValidItems(items) {
  if (!Array.isArray(items)) { return false; }
  for (let i = 0; i < items.length; i++) {
    const it = items[i];
    if (!it || typeof it.slot !== 'number' || typeof it.name !== 'string') { return false; }
  }
  return true;
}

// 全生徒×全持ち物の notBrought を作る
function buildInitialNotBrought(items) {
  const result = {};
  for (let id = 1; id <= STUDENT_COUNT; id++) {
    result[String(id)] = items.map(function (it) { return it.slot; });
  }
  return result;
}

// notBrought が正しい形式か確認する
function isValidNotBrought(nb) {
  if (!nb || typeof nb !== 'object' || Array.isArray(nb)) { return false; }
  for (let id = 1; id <= STUDENT_COUNT; id++) {
    if (!Array.isArray(nb[String(id)])) { return false; }
  }
  return true;
}

// 持ち物一覧を取得する（初期化済み前提）
function getItems() {
  const items = loadStored('items');
  return isValidItems(items) ? items : [];
}

// 持ち物一覧を保存する
function saveItems(items) {
  saveStored('items', items);
}

// 忘れ物データを取得する（初期化済み前提）
function getNotBrought() {
  const nb = loadStored('notBrought');
  return isValidNotBrought(nb) ? nb : buildInitialNotBrought(getItems());
}

// 忘れ物データを保存する
function saveNotBrought(nb) {
  saveStored('notBrought', nb);
}

// 忘れ物データを初期状態に戻す
function resetNotBrought() {
  saveNotBrought(buildInitialNotBrought(getItems()));
}

// 管理者画面の並べ替えモードを取得する
function getAdminSortMode() {
  const mode = loadStored('adminSortMode');
  const modes = ['student', 'item', 'brought', 'notBrought'];
  return modes.indexOf(mode) >= 0 ? mode : 'student';
}

// 管理者画面の並べ替えモードを保存する
function saveAdminSortMode(mode) {
  saveStored('adminSortMode', mode);
}

// 持ち物を枠番号から探す（なければ null）
function findItemBySlot(slot) {
  const items = getItems();
  for (let i = 0; i < items.length; i++) {
    if (items[i].slot === slot) { return items[i]; }
  }
  return null;
}

// 持ち物を追加する。fixedSlot があればその枠、なければ空いている最小の枠を割り当て、全生徒の忘れ物に加える
function addItem(name, fixedSlot) {
  const items = getItems();
  let slot = 1;
  if (fixedSlot) {
    slot = fixedSlot;
  } else {
    while (findItemBySlot(slot)) { slot++; }
  }
  items.push({ slot: slot, name: name });
  items.sort(function (a, b) { return a.slot - b.slot; });
  saveItems(items);
  const nb = getNotBrought();
  for (let id = 1; id <= STUDENT_COUNT; id++) {
    nb[String(id)].push(slot);
  }
  saveNotBrought(nb);
}

// 持ち物を削除する。items と全生徒の忘れ物から slot を除く
function removeItem(slot) {
  saveItems(getItems().filter(function (it) { return it.slot !== slot; }));
  const nb = getNotBrought();
  for (let id = 1; id <= STUDENT_COUNT; id++) {
    nb[String(id)] = nb[String(id)].filter(function (s) { return s !== slot; });
  }
  saveNotBrought(nb);
  const checks = getHomeChecks();
  Object.keys(checks).forEach(function (id) {
    checks[id] = checks[id].filter(function (s) { return s !== slot; });
  });
  saveHomeChecks(checks);
}

// 生徒用のチェック状況（homeChecks）を取得する。{ "<生徒ID>": [枠番号, ...] }。壊れていたら空 {}
function getHomeChecks() {
  const checks = loadStored('homeChecks');
  if (!checks || typeof checks !== 'object' || Array.isArray(checks)) { return {}; }
  const result = {};
  Object.keys(checks).forEach(function (id) {
    if (Array.isArray(checks[id])) { result[id] = checks[id]; }
  });
  return result;
}

// 生徒用のチェック状況を保存する
function saveHomeChecks(checks) {
  saveStored('homeChecks', checks);
}

// 指定した生徒のチェック済み枠番号の配列を返す
function getCheckedSlots(studentId) {
  const list = getHomeChecks()[String(studentId)];
  return Array.isArray(list) ? list : [];
}

// 役割（'teacher' | 'student'）を取得する。未設定・不正なら null
function getRole() {
  const role = loadStored('role');
  return (role === 'teacher' || role === 'student') ? role : null;
}

// 役割を保存する
function saveRole(role) {
  saveStored('role', role);
}

// 生徒IDを取得する。未設定・不正（1〜STUDENT_COUNT の整数でない）なら null
function getStudentId() {
  const id = loadStored('studentId');
  if (typeof id !== 'number' || id % 1 !== 0 || id < 1 || id > STUDENT_COUNT) { return null; }
  return id;
}

// 生徒IDを保存する
function saveStudentId(id) {
  saveStored('studentId', id);
}

// 保存済みの生徒IDを消す
function clearStudentId() {
  try {
    localStorage.removeItem('studentId');
  } catch (e) {
    // 消せない環境では何もしない
  }
}

// LocalStorage を初期化する（未保存・破損時は JSON から初期データを入れる）。Promise を返す
function initStorage() {
  const isCurrentVersion = loadStored('dataVersion') === DATA_VERSION;
  if (!isCurrentVersion) {
    saveStored('homeChecks', {});
    localStorage.removeItem('notBrought');
  }
  const stored = loadStored('items');
  let itemsPromise;
  if (isCurrentVersion && isValidItems(stored)) {
    itemsPromise = Promise.resolve(stored);
  } else {
    itemsPromise = fetchJson('data/items.json').then(function (items) {
      saveItems(items);
      return items;
    });
  }
  return itemsPromise.then(function (items) {
    if (!isValidNotBrought(loadStored('notBrought'))) {
      saveNotBrought(buildInitialNotBrought(items));
    }
    saveStored('dataVersion', DATA_VERSION);
  });
}
