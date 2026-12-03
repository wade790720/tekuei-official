type MenuEntry = { label: string; icon: string }
type MenuItem = MenuEntry & { sub?: MenuEntry[]; separated?: true }

/** Interactive demos a post can hold (demoCard). `name` is shown in the editor only. */
export const DEMO_NAMES: Record<string, string> = {
  'icon-swap': '圖示切換',
  'concentric-compare': '巢狀圓角：並排比較',
  'concentric-adjust': '巢狀圓角：調整數值',
  'text-wrap-balance': '文字換行：balance',
  'text-wrap-pretty': '文字換行：pretty',
  'text-wrap-both': '文字換行：標題 balance、說明 pretty',
  'font-smoothing': '字體平滑',
  'exit-subtle': '低調的退場',
  'outline-photo': '圖片外框：照片',
  'outline-swatch': '圖片外框：色塊',
  'safe-triangle': '滑鼠移動意圖：Safe Triangle',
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
    },
    concentric: {
      wrong: '內外圓角相同',
      right: '外圓角等於內圓角加內距',
      showValues: '顯示數值',
      outer: '外圓角',
      inner: '內圓角',
      pad: '內距',
    },
    wrap: {
      title: '安靜的版面，配一個精準的記憶點',
      desc: '網站本身就是作品，它要讓人看得出這個人會寫程式，也有美感。',
      width: '寬度',
      guides: '顯示參考線',
    },
    smoothing: {
      subpixel: '次像素渲染',
      subpixelText: 'macOS 預設用次像素反鋸齒，淺色字在深色底上會顯得比較粗。',
      gray: '灰階反鋸齒',
      grayText: '改用灰階反鋸齒，淺色字變得比較細、比較銳利。',
    },
    exit: {
      animate: '動畫',
      full: '完整滑出',
      subtle: '低調退場',
    },
    outline: {
      show: '顯示外框',
      on: '有外框',
      off: '沒有外框',
      photo: '夢境與孤寂的邊界，藍白色的弧形光線像星軌一樣鋪滿牆面',
      swatch: '由暗到亮的八個色塊',
    },
    safe: {
      without: '沒有 Safe Triangle',
      with: '有 Safe Triangle',
      items: [
        {
          label: '最近開啟',
          icon: 'clock',
          sub: [
            { label: '年度報告', icon: 'file' },
            { label: '展覽企劃', icon: 'slides' },
            { label: '預算表', icon: 'table' },
            { label: '錦鯉素材', icon: 'image' },
          ],
        },
        {
          label: '分享',
          icon: 'share',
          sub: [
            { label: '複製連結', icon: 'link' },
            { label: '傳送給聯絡人', icon: 'send' },
            { label: '嵌入網站', icon: 'code' },
          ],
        },
        {
          label: '匯出',
          icon: 'export',
          sub: [
            { label: '圖片', icon: 'image' },
            { label: '文件', icon: 'file' },
            { label: '簡報', icon: 'slides' },
          ],
        },
        { label: '重新命名', icon: 'rename', separated: true },
        { label: '刪除', icon: 'delete' },
      ] as MenuItem[],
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
    },
    concentric: {
      wrong: 'Same radius inside and out',
      right: 'Outer radius is inner radius plus padding',
      showValues: 'Show values',
      outer: 'Outer radius',
      inner: 'Inner radius',
      pad: 'Padding',
    },
    wrap: {
      title: 'A quiet layout with one precise detail to remember',
      desc: 'The site is the work itself: it should show someone who writes code and has taste.',
      width: 'Width',
      guides: 'Show guides',
    },
    smoothing: {
      subpixel: 'Subpixel rendering',
      subpixelText: 'macOS smooths text with subpixel antialiasing by default, so light text on a dark background looks heavier.',
      gray: 'Grayscale antialiasing',
      grayText: 'With grayscale antialiasing, light text renders thinner and crisper.',
    },
    exit: {
      animate: 'Animate',
      full: 'Full exit',
      subtle: 'Subtle exit',
    },
    outline: {
      show: 'Show outline',
      on: 'With outline',
      off: 'No outline',
      photo: 'The Boundary of Dreams and Solitude: blue and white arcs of light trail across the walls like star trails',
      swatch: 'Eight swatches from dark to light',
    },
    safe: {
      without: 'No safe triangle',
      with: 'Safe triangle',
      items: [
        {
          label: 'Open recent',
          icon: 'clock',
          sub: [
            { label: 'Annual report', icon: 'file' },
            { label: 'Exhibition plan', icon: 'slides' },
            { label: 'Budget', icon: 'table' },
            { label: 'Koi sketches', icon: 'image' },
          ],
        },
        {
          label: 'Share',
          icon: 'share',
          sub: [
            { label: 'Copy link', icon: 'link' },
            { label: 'Send to contact', icon: 'send' },
            { label: 'Embed', icon: 'code' },
          ],
        },
        {
          label: 'Export',
          icon: 'export',
          sub: [
            { label: 'Image', icon: 'image' },
            { label: 'Document', icon: 'file' },
            { label: 'Slides', icon: 'slides' },
          ],
        },
        { label: 'Rename', icon: 'rename', separated: true },
        { label: 'Delete', icon: 'delete' },
      ] as MenuItem[],
    },
  },
}
