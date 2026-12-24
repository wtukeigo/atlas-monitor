# ATLAS Monitor のデータ

[English](DATA_SOURCES.en.md)

ATLAS Collaboration が CERN Open Data Portal で公開した Run 2、pp、√s = 13 TeV のデータを教育目的で抜粋した。CC0 の対象である数値データに単位変換・選別・派生量計算を施した。原データ、実験ソフトウェア、内部資料は配布していない。本ツールは非公式で、ATLAS および CERN による承認・保証はない。ATLAS の[引用方針](https://opendata.atlas.cern/docs/documentation/ethical_legal/citation_policy)も、これらのデータを使った成果物を ATLAS と CERN は承認しないと明記している。成果を公表するときは各データセットの DOI を引用すること。下記レコードはいずれも [CC0 1.0 Universal](https://creativecommons.org/publicdomain/zero/1.0/) で、改変・再配布できる。教育モデル TOY は独自の模式例で、観測情報でも公式 MC でもない。

## データ引用と抽出位置

以下は ATLAS Collaboration, CERN Open Data Portal。15001〜15006 は教育用 2020 release、DATA は 2016 年の衝突。表の番号は ROOT の **0 始まり**。GUI の Entry は 1 を足す。

|レコード・引用 DOI|ファイル、総事象数|収録内容と entry|
|---|---|---|
|[15001 1lep](https://opendata.cern.ch/record/15001) · [10.7483/OPENDATA.ATLAS.NQ31.Y1OO](https://doi.org/10.7483/OPENDATA.ATLAS.NQ31.Y1OO)|data_A.1lep.root、9,796,409|DATA W → μν (0)、eν (6)、tt̅ (103, 137) 候補|
|[15003 2lep](https://opendata.cern.ch/record/15003) · [10.7483/OPENDATA.ATLAS.GQ1W.I9VI](https://doi.org/10.7483/OPENDATA.ATLAS.GQ1W.I9VI)|data_A.2lep.root、668,152|DATA Z → μμ (5, 7)、ee (0, 1) 候補|
|[15005 4lep](https://opendata.cern.ch/record/15005) · [10.7483/OPENDATA.ATLAS.2Y1T.TLGL](https://doi.org/10.7483/OPENDATA.ATLAS.2Y1T.TLGL)|data_A.4lep.root、39。mc_341947.ZH125_ZZ4lep.4lep.root、14,485|DATA ZZ 候補 (1, 2)、MC ZH → Z + ZZ* (2, 3)|
|[15006 GamGam](https://opendata.cern.ch/record/15006) · [10.7483/OPENDATA.ATLAS.B5BJ.3SGS](https://doi.org/10.7483/OPENDATA.ATLAS.B5BJ.3SGS)|data_A.GamGam.root、430,344|DATA γγ 探索領域 (15, 25)、変換候補 (0)、γγ + 2 jets 以上 (6, 10)|
|[80012 Higgs MC](https://opendata.cern.ch/record/80012) · [10.7483/OPENDATA.ATLAS.Z2J9.709J](https://doi.org/10.7483/OPENDATA.ATLAS.Z2J9.709J)|DAOD_PHYSLITE.38191334._000001.pool.root.1、50,000|MC ggH125 → γ*γ、近接電子対 (0, 6)|

選択条件は各事象の情報欄に記録。1lep・2lep・GamGam は先頭180件、4lep は最大100件から条件を満たした最初の例を採用し、同じ Run と Event の重複を除いた。W 候補の選択にはレプトン質量を無視した横質量を用いた。b 印は本教材の jet_MV2c10 > 0.8244273 という閾値判定で、真のフレーバーは不明。実データは背景を含み得る。光子対の質量窓だけでヒッグスを確定できない。抽出事象の頻度から断面積や効率を求めることもできない。

## 保存情報と限界

- 教育用 ROOT は TTree mini。4lep の81枝には runNumber、eventNumber、lep_pt 等の可変長配列（std::vector<float> 等）がある。MeV から GeV、mm から m に変換。φ は rad。MET は横平面成分のみ。光子変換は photon_convType の分類のみで、頂点や娘飛跡は未収録。外部入力はこの形式に限定し、Run と channelNumber の一致で DATA と推定する。独自データや他リリースには適用しないこと。
- PHYSLITE の CollectionTree から29枝を選び、先頭12件のうち TruthElectrons が異符号の2本で ΔR < 0.02、AnalysisElectrons が1本の2例を収録。Truth は電子のみ。再構成は AnalysisElectrons と AnalysisPhotons、残存する InDetTrackParticles、PrimaryVertices の type 1・3、egammaClusters の calE, calEta, calPhi に限定。電子 E は pT・η・m、光子 E は質量ゼロで計算。f1 は保存値。個別の Truth・track・cluster の対応や合体は未判定。
- track は qOverP の符号と θ から pT = sinθ / |qOverP|、η = −ln tan(θ/2) を計算。d0、z0 + vz（この例では vz = 0）を使用し、横方向の参照点を原点と近似。螺旋は一様磁場での外挿。測定点列、全 ID 飛跡、カロリメータのセル・層別情報は復元していない。
- 利用条件は2026年12月に各レコードの公開情報で確認した。
- [低レベル読み出し MC 15009](https://opendata.cern.ch/record/15009) は約9 GiB の一括アーカイブで、調査したメタデータから再配布条件を確認できなかったため不採用。[Phoenix](https://phoenix.web.cern.ch/) の表示例も収録していない。

## ソース版での再現

ATLAS_monitor 直下で実行。data は Git 管理外の作業フォルダで、raw と processed が必要。Python 3.12、ROOT / PyROOT（XRootD 有効）、uproot 5.7.8、awkward 2.15.1 で確認した。curl は未取得のファイルだけに実行する。配布 ZIP での閲覧には不要。

```sh
mkdir -p data/raw data/processed
for f in data_A.4lep.root mc_341947.ZH125_ZZ4lep.4lep.root; do
  test -e "data/raw/$f" || curl -fSL "https://opendata.cern.ch/record/15005/files/$f" -o "data/raw/$f"
done
python -B fetch.py 1lep 2lep GamGam phys
python -B samples.py
python -B test_adapter.py
python -B adapter.py data/raw/data_A.4lep.root 0 298773 159503087
```

fetch.py は CERN EOS から必要な枝を読み data/processed に JSON を再生成。samples.py は samples.js を上書きする。adapter.py の引数はローカルファイル、0 始まりの entry、任意の Run と Event の組。番号検索を指定すると entry より検索を優先し、1事象分の JSON を標準出力に返す。テストは元 ROOT がない場合、対応する照合をスキップする。

