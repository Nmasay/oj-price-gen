/**
 * 価格・日付・商品名フォーマット、URL空判定のユーティリティ関数群
 */

/**
 * 商品名の表示候補（1行版・最初のスペースで改行した2行版）を生成する
 * 手動改行（\n）が既に含まれる場合は2行版のみを返す
 * @param {string} rawName - 入力された商品名
 * @returns {{ singleLine: string, twoLine: string, hasManualBreak: boolean }}
 */
export function getProductNameCandidates(rawName) {
  if (!rawName) {
    return { singleLine: '', twoLine: '', hasManualBreak: false };
  }
  const trimmed = String(rawName).trim();
  if (trimmed.includes('\n')) {
    const [firstLine, ...rest] = trimmed.split(/\r?\n/);
    const formatted =
      rest.length > 0 ? `${firstLine}\n${rest.join(' ')}` : firstLine;
    return { singleLine: formatted, twoLine: formatted, hasManualBreak: true };
  }
  const twoLine = trimmed.replace(/[ 　]+/, '\n');
  return { singleLine: trimmed, twoLine, hasManualBreak: false };
}

/**
 * 商品名の最初のスペース（半角・全角）のみを改行に変換し、最大2行に整形する
 * @param {string} rawName - 入力された商品名
 * @returns {string} 最大2行に整形された商品名
 */
export function formatProductName(rawName) {
  return getProductNameCandidates(rawName).twoLine;
}

/**
 * 生の入力値からカンマ区切りの価格文字列を生成する
 * @param {string|number} rawInput - 数字を含む文字列
 * @returns {string} カンマ区切りの数値文字列（空の場合は '0'）
 */
export function formatPrice(rawInput) {
  const digits = String(rawInput).replace(/[^\d]/g, '');
  return digits ? Number(digits).toLocaleString() : '0';
}

/**
 * 生の入力値から数字のみを抽出する
 * @param {string} rawInput - 数字を含む文字列
 * @returns {string} 数字のみの文字列
 */
export function extractDigits(rawInput) {
  return String(rawInput).replace(/[^\d]/g, '');
}

/**
 * YYYY-MM-DD 形式の日付文字列を YYYY/M/D 表示形式に変換する
 * @param {string} dateString - YYYY-MM-DD 形式
 * @returns {string} YYYY/M/D 形式（空の場合は空文字列）
 */
export function formatDateDisplay(dateString) {
  if (!dateString) return '';
  const [y, m, d] = dateString.split('-');
  return `${y}/${parseInt(m, 10)}/${parseInt(d, 10)}`;
}

/**
 * 本日の日付を YYYY-MM-DD 形式で返す
 * @returns {string}
 */
export function formatTodayDate() {
  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, '0');
  const dd = String(today.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

/**
 * 本日の日付を YYYY/M/D 表示形式で返す
 * @returns {string}
 */
export function formatTodayDisplay() {
  const today = new Date();
  return `${today.getFullYear()}/${today.getMonth() + 1}/${today.getDate()}`;
}

/**
 * テキストが空、または AppSheet の空URL表現であるかを判定する
 * @param {string} text - 判定するURL文字列
 * @returns {boolean} 空の場合は true
 */
export function isUrlEmpty(text) {
  if (!text) return true;
  const trimmed = text.trim();
  if (trimmed === '') return true;

  if (
    trimmed === '{"Url":"","LinkText":""}' ||
    trimmed.includes('{"Url":"') ||
    trimmed.includes('"Url":""')
  ) {
    return true;
  }

  if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
    try {
      const parsed = JSON.parse(trimmed);
      if (parsed && (parsed.Url === '' || parsed.url === '')) {
        return true;
      }
    } catch {
      // パースできない場合は通常の文字列として判定を進める
    }
  }

  return false;
}
