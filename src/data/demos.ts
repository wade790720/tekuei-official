/** Interactive demos a post can hold (demoCard). `name` is shown in the editor only. */
export const DEMO_NAMES: Record<string, string> = {
  'icon-swap': '圖示切換',
  'concentric-compare': '巢狀圓角：並排比較',
  'concentric-formula': '巢狀圓角：公式',
  'concentric-adjust': '巢狀圓角：調整數值',
}

export const DEMO_LABELS = {
  zh: {
    iconSwap: {
      group: '圖示切換的三種做法，按下圖示試試看',
      copy: '複製',
      copied: '已複製',
      instant: '直接替換',
      fade: '只有透明度',
      all: '透明度、模糊、縮放',
      none: '沒有動畫',
      opacity: '透明度',
      blur: '模糊',
      scale: '縮放',
      easing: '動畫曲線',
      spring: '彈簧',
      css: 'CSS',
      playAll: '一起播放',
    },
    concentric: {
      wrong: '內外圓角相同',
      right: '外圓角等於內圓角加內距',
      showValues: '顯示數值',
      outer: '外圓角',
      inner: '內圓角',
      pad: '內距',
    },
  },
  en: {
    iconSwap: {
      group: 'Three ways to swap an icon. Press an icon to try it',
      copy: 'Copy',
      copied: 'Copied',
      instant: 'Instant swap',
      fade: 'Opacity only',
      all: 'Opacity, blur, scale',
      none: 'No animation',
      opacity: 'Opacity',
      blur: 'Blur',
      scale: 'Scale',
      easing: 'Easing',
      spring: 'Spring',
      css: 'CSS',
      playAll: 'Play all',
    },
    concentric: {
      wrong: 'Same radius inside and out',
      right: 'Outer radius is inner radius plus padding',
      showValues: 'Show values',
      outer: 'Outer radius',
      inner: 'Inner radius',
      pad: 'Padding',
    },
  },
}
