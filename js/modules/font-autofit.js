/**
 * テキストをコンテナに収まる最適なフォントサイズに自動調整するモジュール
 * 二分探索（バイナリサーチ）で0.5px刻みの精度で最適値を算出する
 */
import { getProductNameCandidates } from '../utils/format.js';

/**
 * テキストが枠（親コンテナ）に収まっているかを判定する
 * @param {HTMLElement} element - テキストを含むインナータグ
 * @param {HTMLElement} container - 高さと幅が固定された親コンテナ
 * @returns {boolean} はみ出している場合は true
 */
export function isOverflowing(element, container) {
  const maxWidth = element.clientWidth || container.clientWidth;
  return (
    element.scrollHeight > container.clientHeight + 1 ||
    element.scrollWidth > maxWidth + 1
  );
}

/**
 * テキストをコンテナに収まる最適なフォントサイズに自動調整する（二分探索）
 * @param {HTMLElement} element - テキストを含むインナータグ
 * @param {HTMLElement} container - 高さ・幅制限のある親コンテナ
 * @param {number} maxPx - 最大フォントサイズ (px)
 * @param {number} minPx - 最小フォントサイズ (px)
 * @returns {number} 計算された最適フォントサイズ (px)
 */
export function adjustFontSize(element, container, maxPx, minPx = 6) {
  const originalMaxHeight = element.style.maxHeight;
  const originalHeight = element.style.height;
  const originalOverflow = element.style.overflow;

  element.style.maxHeight = 'none';
  element.style.height = 'auto';
  element.style.overflow = 'visible';

  let low = Math.floor(minPx * 2);
  let high = Math.floor(maxPx * 2);
  let optimalSize = low;
  let safetyCounter = 0;

  while (low <= high && safetyCounter < 100) {
    safetyCounter++;
    const mid = Math.floor((low + high) / 2);
    element.style.fontSize = `${mid / 2}px`;

    if (isOverflowing(element, container)) {
      high = mid - 1;
    } else {
      optimalSize = mid;
      low = mid + 1;
    }
  }

  const finalSize = optimalSize / 2;
  element.style.fontSize = `${finalSize}px`;

  element.style.maxHeight = originalMaxHeight;
  element.style.height = originalHeight;
  element.style.overflow = originalOverflow;

  return finalSize;
}

/**
 * 商品名の1行表示と2行表示（最初の空白で改行）の最適フォントサイズを比較し、
 * より大きく表示できる方（同サイズなら1行）を適用する
 * @param {HTMLElement} element - テキストを含むインナータグ
 * @param {HTMLElement} container - 高さ・幅制限のある親コンテナ
 * @param {string} rawName - 入力された生の商品名
 * @param {number} maxPx - 最大フォントサイズ (px)
 * @param {number} minPx - 最小フォントサイズ (px)
 * @returns {number} 採用されたフォントサイズ (px)
 */
export function adjustProductNameFontSize(
  element,
  container,
  rawName,
  maxPx,
  minPx = 5
) {
  const { singleLine, twoLine, hasManualBreak } =
    getProductNameCandidates(rawName);

  if (!singleLine || hasManualBreak || singleLine === twoLine) {
    element.textContent = twoLine;
    return adjustFontSize(element, container, maxPx, minPx);
  }

  element.textContent = singleLine;
  const singleSize = adjustFontSize(element, container, maxPx, minPx);

  element.textContent = twoLine;
  const twoSize = adjustFontSize(element, container, maxPx, minPx);

  if (twoSize > singleSize) {
    return twoSize;
  }

  element.textContent = singleLine;
  element.style.fontSize = `${singleSize}px`;
  return singleSize;
}

/**
 * 手動指定されたフォントサイズで商品名を適用する
 * 指定サイズで1行に収まる場合は1行、はみ出す場合は最初の空白で2行にする
 * @param {HTMLElement} element - テキストを含むインナータグ
 * @param {HTMLElement} container - 高さ・幅制限のある親コンテナ
 * @param {string} rawName - 入力された生の商品名
 * @param {number|string} fontSizePx - 指定フォントサイズ (px)
 */
export function applyProductNameWithManualSize(
  element,
  container,
  rawName,
  fontSizePx
) {
  const { singleLine, twoLine, hasManualBreak } =
    getProductNameCandidates(rawName);
  element.style.fontSize = `${fontSizePx}px`;

  if (!singleLine || hasManualBreak || singleLine === twoLine) {
    element.textContent = twoLine;
    return;
  }

  const originalMaxHeight = element.style.maxHeight;
  const originalHeight = element.style.height;
  const originalOverflow = element.style.overflow;

  element.style.maxHeight = 'none';
  element.style.height = 'auto';
  element.style.overflow = 'visible';
  element.textContent = singleLine;

  const overflowsSingle = isOverflowing(element, container);

  element.style.maxHeight = originalMaxHeight;
  element.style.height = originalHeight;
  element.style.overflow = originalOverflow;

  if (overflowsSingle) {
    element.textContent = twoLine;
  }
}

/**
 * フォントサイズの自動/手動トグル制御をセットアップする共通関数
 * タイトル用とメモ用で重複していたロジックを統合
 * @param {Object} config
 * @param {HTMLInputElement} config.checkbox - 自動調整ON/OFFチェックボックス
 * @param {HTMLInputElement} config.slider - 手動調整スライダー
 * @param {HTMLElement} config.display - フォントサイズ表示ラベル
 * @param {HTMLElement} config.targetElement - フォントサイズ適用先のテキスト要素
 * @param {Function} config.triggerAutofit - 自動調整を実行するコールバック
 * @param {Function} [config.onManualSizeChange] - 手動サイズ変更時のカスタム適用コールバック
 */
export function setupFontSizeControl({
  checkbox,
  slider,
  display,
  targetElement,
  triggerAutofit,
  onManualSizeChange,
}) {
  const applyManualSize = (val) => {
    display.textContent = `${val}px`;
    if (onManualSizeChange) {
      onManualSizeChange(val);
    } else {
      targetElement.style.fontSize = `${val}px`;
    }
  };

  checkbox.addEventListener('change', (e) => {
    const isAuto = e.target.checked;
    slider.disabled = isAuto;

    if (isAuto) {
      triggerAutofit();
    } else {
      applyManualSize(slider.value);
    }
  });

  slider.addEventListener('input', (e) => {
    applyManualSize(e.target.value);
  });
}
