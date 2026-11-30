# TODO

TEKUEI 網站的待辦清單
做完一項，就把 `[ ]` 改成 `[x]`，或直接刪掉那一行。
「誰做」：**Wade** 表示要你決定或操作，**Claude** 表示可以交給 AI 做。

## 內容

- [ ] **檢查英文翻譯**（Wade）
  首頁的 title、description 和 Hero 的文字，英文是 AI 翻的。位置在 `src/data/homepage.ts`。
- [ ] **案例頁的內文**（Wade）
  Matsu Biennial 和 MONOLAB 的中文內文在 R2 `data.json` 的 `projects.content`。本機 fallback 的 `projects.items` 只有卡片。
- [ ] **案例的新格式圖片**（Wade）
  案例改成以圖片為主的短格式時需要：封面、一組大圖。
- [ ] **YouTube 頻道網址**（Wade 提供，Claude 放上去）
  頁尾的 YouTube 圖示目前沒有連結，位置在 `src/data/homepage.ts` 的 `CONTACT`。
- [ ] **FAQ 和 Privacy policy 頁面**（Wade 決定要不要做）
  Shatter Footer 的 Resources 欄先顯示成文字，沒有連結。

## SEO

- [ ] **Google Search Console**（Wade）
  驗證網域，提交 `https://tekuei.com/sitemap.xml`。
- [ ] **Bing Webmaster Tools**（Wade，選填）
  可以從 Search Console 直接匯入。
- [ ] **檢查分享預覽**（Wade）
  把首頁和一篇文章的連結貼到 Threads、LINE、IG，看標題、說明、圖片是否正確。
