# Lurito DX - 印紙税判定ツール

契約書の印紙税を自動判定するインタラクティブツール。

## 📋 プロジェクト構成

```
lurito-stamp-tax-tool/
├── package.json
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
├── index.html
├── README.md
└── src/
    ├── main.jsx
    ├── App.jsx           ← メインコンポーネント
    └── index.css
```

## 🚀 ローカルで動かす（テスト）

```bash
# 1. 依存パッケージをインストール
npm install

# 2. 開発サーバー起動
npm run dev

# → http://localhost:5173 で動作確認
```

## 📦 ビルド

```bash
npm run build

# → dist/ フォルダに静的ファイル一式が生成される
```

---

## ☁️ Cloudflare Pages にデプロイ（推奨）

### 方法A：GitHub連携でオートデプロイ（推奨）

1. **GitHubにリポジトリ作成**
   ```bash
   cd lurito-stamp-tax-tool
   git init
   git add .
   git commit -m "initial commit"
   git remote add origin https://github.com/[your-username]/lurito-stamp-tax-tool.git
   git push -u origin main
   ```

2. **Cloudflare Dashboard → Workers & Pages → Create application → Pages → Connect to Git**

3. **リポジトリを選択して、ビルド設定を入力**
   - Framework preset: **Vite**
   - Build command: `npm run build`
   - Build output directory: `dist`
   - Node version: `20` (環境変数で `NODE_VERSION=20` を設定)

4. **Save and Deploy**
   - 数分でビルドが完了
   - `xxx-xxx.pages.dev` のURLが発行される

5. **カスタムドメイン設定（オプション）**
   - Pages プロジェクト → Custom domains → Set up a custom domain
   - `stamp-tax.lurito.jp` など自由に設定可能
   - DNS設定はCloudflareが自動で案内

### 方法B：Wrangler CLI で直接デプロイ（GitHub使わない場合）

```bash
# 1. Wrangler CLIをインストール
npm install -g wrangler

# 2. Cloudflareにログイン
wrangler login

# 3. ビルド
npm run build

# 4. デプロイ
wrangler pages deploy dist --project-name=lurito-stamp-tax-tool
```

---

## 🔗 Luritoサイトへの統合

既存のLuritoサイトのナビバーにリンクを追加する場合：

```html
<!-- ナビバーに追加 -->
<a href="https://stamp-tax.lurito.jp" target="_blank" rel="noopener">
  印紙税判定
</a>
```

もしくはサブディレクトリとしてホストする場合、Pages の `vite.config.js` に `base` を設定：

```js
export default defineConfig({
  plugins: [react()],
  base: '/stamp-tax/',  // lurito.jp/stamp-tax/ で公開する場合
  build: {
    outDir: 'dist',
  },
});
```

---

## 📝 使い方

1. トップから「契約書の形式」を選択（紙 or 電子）
2. 電子契約の場合 → 即「印紙不要」と判定
3. 紙契約の場合 → 業務性質、継続性、期間、金額等を順次入力
4. 最終画面で自動判定された印紙税額を表示
5. 必要に応じて印刷・PDF保存

## 🎯 判定ロジック

国税庁の以下の基準に準拠：
- 第2号文書（請負に関する契約書）
- 第7号文書（継続的取引の基本となる契約書）
- 第2号文書と第7号文書の重複適用ルール（通則3のイ）
- 自動更新条項の扱い（初回期間のみで計算）

## ⚠️ 注意事項

本ツールは実務判断の参考情報です。重要な契約については、税理士等の専門家にご相談ください。

---

## 🏗️ 技術スタック

- React 18
- Vite 5
- Tailwind CSS 3
- lucide-react（アイコン）

## 📄 ライセンス

© Lurito DX Tools
