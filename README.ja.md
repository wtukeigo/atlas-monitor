# ATLAS Monitor

[English](README.md)

CERN の ATLAS 実験が記録した実際の陽子衝突を見て、崩壊した粒子の質量を自分で求める教材です。学生や教員向けの非公式オフラインビューアで、アカウント、通信、物理用ソフトは不要です。

![2本のミューオンを選んだ Z → μ⁺μ⁻ 候補](docs/screenshot-ja.png)

## はじめる

[最新の Release](https://github.com/wtukeigo/atlas-monitor/releases/latest) から `atlas-monitor-v1.0.0.zip` をダウンロードし、フォルダごと展開して、どちらかを開いてください。

| | 必要なもの | できること |
|---|---|---|
| **Open.html** | 新しいブラウザ。OS は問いません | 同梱の19事象、演習、粒子の学習、クイズ |
| **ATLAS Monitor.app** | macOS 14 以降（Apple シリコン・Intel） | 上に加え、ATLAS 2020 教育用 ROOT ファイルの表示 |

アプリは Apple の公証を受けていないため、初回に macOS が起動を止めることがあります。セキュリティ設定を変える必要はありません。`Open.html` で同じ内容を見られます。`.js` と `.css` は同じ場所に置いてください。

表示言語は端末の設定に従い、日本語なら日本語、それ以外は英語で始まります。右上の **日本語 / English** で変更できます。選択は端末内だけに保存され、切り替えても事象、選択した粒子、設定はそのままです。

## 最初の5分：Z 候補の質量を求める

**最初の5分** を押すと、操作、観察するポイント、考えてみる問い、解説が順に出ます。いつでも閉じられます。

1. 検出器を回し、層の重なりを見る。
2. ミューオン2本の横運動量 pT、向き η、角度 φ を読む。
3. 両方を選ぶと不変質量は **92.617 GeV**。m² ≈ 2 pT₁ pT₂ (cosh Δη − cos Δφ) で手計算してみる。
4. 2つ目の事象（88.339 GeV）と、Z ボソンの質量 約 91.19 GeV を比べる。1事象で Z と言い切れるか考える。
5. ヒッグス粒子のシミュレーションを開き、DATA・MC・TOY を区別する。

## DATA・MC・TOY

| 表示 | 意味 | このアプリでは |
|---|---|---|
| **DATA** | ATLAS が2016年に記録した衝突。起きた過程は推測するしかありません。 | 15事象 |
| **MC** | ATLAS のシミュレーション（モンテカルロ）。生成した過程が分かっています。 | 4事象 |
| **TOY** | このアプリのための簡略な教育モデル。実測値でも公式シミュレーションでもありません。 | 「粒子を学ぶ」 |

「候補」は選別条件に合った事象という意味で、背景も含み得ます。検出器は簡略図で、矢印は方向を示し、測定されたヒットではありません。

## データの出典と利用条件

同梱事象は CERN Open Data Portal の ATLAS 公開データの抜粋で、[CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) で公開されています。選別と単位変換を加えました。

| レコード | DOI |
|---|---|
| [15001](https://opendata.cern.ch/record/15001) | [10.7483/OPENDATA.ATLAS.NQ31.Y1OO](https://doi.org/10.7483/OPENDATA.ATLAS.NQ31.Y1OO) |
| [15003](https://opendata.cern.ch/record/15003) | [10.7483/OPENDATA.ATLAS.GQ1W.I9VI](https://doi.org/10.7483/OPENDATA.ATLAS.GQ1W.I9VI) |
| [15005](https://opendata.cern.ch/record/15005) | [10.7483/OPENDATA.ATLAS.2Y1T.TLGL](https://doi.org/10.7483/OPENDATA.ATLAS.2Y1T.TLGL) |
| [15006](https://opendata.cern.ch/record/15006) | [10.7483/OPENDATA.ATLAS.B5BJ.3SGS](https://doi.org/10.7483/OPENDATA.ATLAS.B5BJ.3SGS) |
| [80012](https://opendata.cern.ch/record/80012) | [10.7483/OPENDATA.ATLAS.Z2J9.709J](https://doi.org/10.7483/OPENDATA.ATLAS.Z2J9.709J) |

事象番号、選別条件、加工内容は [DATA_SOURCES.md](DATA_SOURCES.md) にあります。ATLAS と CERN は本ツールを承認・保証していません。

ここで使う公開データの記録・シミュレーション・再構成・公開を行った ATLAS Collaboration に感謝します。

## 自分の ROOT ファイルを開く（任意・Mac アプリ）

Python 3.10 以上と、別途導入した [uproot](https://github.com/scikit-hep/uproot5) 5、[awkward](https://github.com/scikit-hep/awkward) 2 が必要です。**ファイルを開く** から、信頼できる Python と `.root` ファイルを選びます。対応するのは ATLAS 2020 教育用の mini 形式だけで、AOD、ESD、PHYSLITE は開けません。読み取りは Mac の中で行い、外部には送信しません。環境が足りないときは確認する点を表示し、同梱事象はそのまま使えます。

## さらに詳しく

- [LEARNING.md](LEARNING.md)：「粒子を学ぶ」の使い方とモデルの限界
- [DETECTOR.md](DETECTOR.md)：簡略検出器と座標の約束

## ソースからビルドする

実行だけなら `index.html` をブラウザで開けば動きます。macOS 14 以降と Xcode Command Line Tools では次を実行できます。

```bash
bash tests/run.sh    # Node.js 22 以降が必要。Python の試験には uproot と awkward も必要
bash build.sh        # dist/atlas-monitor.zip を作る
```

日英の文言は `strings.js`（1つのキーに両言語）にあります。

素粒子物理を学ぶ3つのアプリ [hep-tools](https://github.com/wtukeigo/hep-tools) のひとつです。

## ライセンス

コードは [MIT License](LICENSE)、事象データは上記のとおり CC0 1.0 です。詳しくは [THIRD_PARTY.md](THIRD_PARTY.md) を見てください。「ATLAS」「CERN」はデータの出所を説明するために使っています。
