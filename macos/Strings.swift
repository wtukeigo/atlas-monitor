// One key, both languages.
let appText: [String: (ja: String, en: String)] = [
    "quit": ("ATLAS Monitor を終了", "Quit ATLAS Monitor"),
    "edit": ("編集", "Edit"),
    "cut": ("カット", "Cut"),
    "copy": ("コピー", "Copy"),
    "paste": ("ペースト", "Paste"),
    "selectAll": ("すべてを選択", "Select All"),
    "busy": ("処理中または不正な要求です", "Busy, or the request is not valid"),
    "pickPython": ("信頼できる Python 実行ファイルを指定（uproot・awkward 導入済み）",
                   "Choose a Python executable you trust, with uproot and awkward installed"),
    "notPython": ("python または python3 等の実行ファイルを選択してください", "Choose an executable such as python or python3"),
    "pickRoot": ("信頼できる ROOT ファイルまたはフォルダ（直下のみ）", "Choose ROOT files you trust, or a folder (its top level only)"),
    "noRoot": (".root または .root.1 等が見つかりません", "No .root or .root.1 file was found"),
    "badEntry": ("ファイル・事象番号を確認してください", "Check the file and the event number"),
    "readFailed": ("読取失敗。Python 3.10 以上と uproot 5・awkward 2 の導入状況を確認してください。",
                   "Reading failed. Check that this Python is 3.10 or later and has uproot 5 and awkward 2."),
    "unknown": ("未対応の操作", "Unknown action"),
]
