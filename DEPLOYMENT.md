# 🚀 PomodoroTimer Chrome Extension - デプロイメントガイド

## 配布パッケージ

✅ **配布用ZIPファイル**: `pomodorotimer-extension.zip`
- 必要なファイルのみを含む軽量パッケージ
- Chrome Web Storeへの提出準備完了

## デプロイメント方法

### 1. Chrome Web Store への公開（推奨）

#### 事前準備
1. **Google Developer アカウント**
   - Chrome Web Store Developer Dashboard にアクセス
   - 一回限りの登録料: $5 USD

2. **必要な素材**
   - ✅ 拡張機能ZIPファイル (`pomodoro-timer-extension.zip`)
   - ✅ アイコン画像 (128x128px) - 既に含まれています
   - 📝 スクリーンショット (1280x800px または 640x400px)
   - 📝 プロモーション画像 (440x280px) - オプション

#### 公開手順
1. **Chrome Web Store Developer Dashboard** にアクセス
   ```
   https://chrome.google.com/webstore/devconsole/
   ```

2. **新しいアイテムを追加**
   - 「新しいアイテム」をクリック
   - `pomodorotimer-extension.zip` をアップロード

3. **ストア掲載情報を入力**
   ```
   名前: PomodoroTimer
   説明: シンプルで効果的なPomodoroTimer。生産性向上のためのタイマー機能、タスク管理、統計機能を提供します。
   カテゴリ: 生産性
   言語: 日本語
   ```

4. **詳細説明（例）**
   ```
   🍅 PomodoroTimer - 生産性を向上させるシンプルなタイマー

   主な機能:
   ⏱️ カスタマイズ可能なタイマー (5-60分)
   📝 タスク管理機能
   📊 完了統計の追跡
   🔔 デスクトップ通知
   🎨 美しいモダンデザイン

   PomodoroTimer技法を使って集中力を高め、生産性を向上させましょう！
   ```

5. **プライバシー設定**
   - 単一目的: ✅ 生産性向上
   - データ収集: なし（ローカルストレージのみ）

6. **審査提出**
   - 「審査のために提出」をクリック
   - 審査期間: 通常1-3営業日

### 2. 直接配布（開発者向け）

#### パッケージ化された拡張機能 (.crx) の作成
```bash
# Chrome で拡張機能をパッケージ化
# chrome://extensions/ → 「拡張機能をパッケージ化」
```

#### 手動インストール手順書
```markdown
## インストール方法

1. `pomodorotimer-extension.zip` をダウンロード
2. ZIPファイルを解凍
3. Chrome で `chrome://extensions/` を開く
4. 「開発者モード」を有効化
5. 「パッケージ化されていない拡張機能を読み込む」をクリック
6. 解凍したフォルダを選択
```

### 3. 企業内配布

#### Google Workspace Admin Console での配布
1. **Admin Console** にアクセス
2. **アプリ → Chrome管理 → アプリと拡張機能**
3. 拡張機能ZIPをアップロード
4. 組織単位に配布設定

## 更新とメンテナンス

### バージョン更新手順
1. `manifest.json` のバージョン番号を更新
2. 変更ログを作成
3. 新しいZIPパッケージを作成
4. Chrome Web Store で更新版をアップロード

### サポート情報
- **サポートメール**: [あなたのメールアドレス]
- **GitHub**: [リポジトリURL]
- **バグレポート**: Issues ページ

## 配布状況

- ✅ 開発完了
- ✅ パッケージ作成完了
- ⏳ Chrome Web Store 審査待ち
- ⏳ 公開準備中

---

**配布準備完了！Chrome Web Store での公開をお勧めします。** 🚀
