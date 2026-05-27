import { useState, useEffect } from "react";

// ツム一覧
const tsums = [
  { id: 1, name: "ガストン" },
  { id: 2, name: "キャプテンライトイヤー" },
  { id: 3, name: "戴冠式エルサ" },
  { id: 4, name: "マレウスドラコニア" },
  { id: 5, name: "ナミネ" },
  { id: 6, name: "ローズ・D・ブケイター" },
  { id: 7, name: "アナキン・スカイウォーカー" },
  { id: 8, name: "導く者モアナ" },
  { id: 9, name: "ジャミル・バイパー" },
  { id: 10, name: "ジャック＆サリー" },
];

function App() {

  // タブ
  const [tab, setTab] = useState("calc");

  // 結果画面
  const [showResult, setShowResult] = useState(false);
  const [savedData, setSavedData] = useState(null);

  // 選択ツム
const [selectedTsum, setSelectedTsum] = useState(tsums[0].name);

  //スキルレベル
  const [skillLevel, setSkillLevel] = useState(6);

  //検索機能
  const [search, setSearch] = useState("");

const filteredTsums = tsums.filter((tsum) =>
  tsum.name.includes(search)
);


  // 入力
  const [baseCoin, setBaseCoin] = useState("");
  const [resultCoin, setResultCoin] = useState("");
  const [score, setScore] = useState("");

  // タイマー
  const [time, setTime] = useState(0);
  const [isRunning, setIsRunning] = useState(false);

  // 履歴
  const [history, setHistory] = useState(() => {
    const saved = localStorage.getItem("tsum-history");
    return saved ? JSON.parse(saved) : [];
  });

  //統計データ
  const currentStats = history.filter(
  (play) =>
    play.tsum === selectedTsum &&
    play.skillLevel === skillLevel
);

  //平均計算
  const averageCoin =
  currentStats.length > 0
    ? Math.floor(
        currentStats.reduce(
          (sum, play) =>
            sum + Number(play.baseCoin),
          0
        ) / currentStats.length
      )
    : 0;

const averageEfficiency =
  currentStats.length > 0
    ? Math.floor(
        currentStats.reduce(
          (sum, play) =>
            sum + play.coinEfficiency,
          0
        ) / currentStats.length
      )
    : 0;

const maxScore =
  currentStats.length > 0
    ? Math.max(
        ...currentStats.map((play) =>
          Number(play.score)
        )
      )
    : 0;

  // アイテム
  const [scoreItem, setScoreItem] = useState(false);
  const [coinItem, setCoinItem] = useState(true);
  const [timeItem, setTimeItem] = useState(false);
  const [expItem, setExpItem] = useState(false);
  const [bombItem, setBombItem] = useState(false);
  const [item54, setItem54] = useState(false);
  const [comboItem, setComboItem] = useState(false);

  // タイマー
  useEffect(() => {
    let interval;

    if (isRunning) {
      interval = setInterval(() => {
        setTime((prev) => prev + 1);
      }, 1000);
    }

    return () => clearInterval(interval);
  }, [isRunning]);

  // 履歴保存
  useEffect(() => {
    localStorage.setItem(
      "tsum-history",
      JSON.stringify(history)
    );
  }, [history]);

  // アイテムコスト
  let itemCost = 0;

  if (scoreItem) itemCost += 500;
  if (coinItem) itemCost += 500;
  if (timeItem) itemCost += 1000;
  if (expItem) itemCost += 500;
  if (bombItem) itemCost += 1500;
  if (item54) itemCost += 1800;
  if (comboItem) itemCost += 1200;

  // 素コイン1.3倍
  const boostedCoin =
    Math.floor(Number(baseCoin || 0) * 1.3);

  // 実質コイン
  const realCoin =
    boostedCoin - itemCost;

  // コイン効率
  const coinPerMinute =
    time > 0
      ? Math.floor((realCoin / time) * 60)
      : 0;

  // スコア効率
  const scorePerMinute =
    time > 0
      ? Math.floor((Number(score || 0) / time) * 60)
      : 0;

  // 履歴追加
  function saveHistory() {

    const newData = {
      tsum: selectedTsum,

      skillLevel,

      baseCoin,
      resultCoin,

      score,

      time,

      coinEfficiency: coinPerMinute,
      scoreEfficiency: scorePerMinute,

      itemCost,

      date: new Date().toLocaleString(),
    };

    // 履歴保存
    setHistory([newData, ...history]);

    // 結果画面表示
    setSavedData(newData);
    setShowResult(true);
  }

  // アイテムUI
  function ItemToggle({
    label,
    cost,
    active,
    setActive,
    color,
  }) {
    return (
      <button
        onClick={() => setActive(!active)}
        className={`w-full rounded-2xl border p-2 flex justify-between items-center transition min-h-[65px]
        ${
          active
            ? "bg-white/10 border-white/30"
            : "bg-white/5 border-white/10"
        }`}
      >

        <div className="text-left">

          <p
            className="font-black text-sm"
            style={{ color }}
          >
            {label}
          </p>

          <p className="text-yellow-100 text-[10px] font-bold">
            {cost.toLocaleString()}コイン
          </p>

        </div>

        {/* スイッチ */}
        <div
          className={`w-10 h-6 rounded-full p-1 transition ${
            active
              ? "bg-pink-400"
              : "bg-gray-500"
          }`}
        >

          <div
            className={`bg-white w-4 h-4 rounded-full transition ${
              active
                ? "translate-x-4"
                : ""
            }`}
          />

        </div>

      </button>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a1020] text-white p-3">

      <div className="max-w-4xl mx-auto">

        {/* タイトル */}
        <div className="mb-4">

          <h1 className="text-xl font-black">
            コイン効率トラッカー
          </h1>

          <p className="text-gray-400 text-xs">
            ツムツム効率計算ツール
          </p>

        </div>

        {/* タブ */}
        <div className="flex gap-2 mb-4">

          <button
            onClick={() => setTab("calc")}
            className={`flex-1 rounded-2xl py-2 font-black text-xs transition ${
              tab === "calc"
                ? "bg-pink-400 text-black"
                : "bg-[#17233b]"
            }`}
          >
            マイ記録
          </button>

          <button
            onClick={() => setTab("history")}
            className={`flex-1 rounded-2xl py-2 font-black text-xs transition ${
              tab === "history"
                ? "bg-pink-400 text-black"
                : "bg-[#17233b]"
            }`}
          >
            履歴
          </button>

        </div>

        {/* 計算タブ */}
        {tab === "calc" && (

          <>

            {/* 結果画面 */}
            {showResult ? (

              <div className="max-w-md mx-auto pb-4">

                <div className="text-center mb-3">

                  <div className="text-3xl mb-1">
                    🎮
                  </div>

                  <h1 className="text-2xl font-black">
                    記録完了！
                  </h1>

                  <p className="text-gray-300 mt-1 text-sm">
                    {savedData.tsum}
                  </p>

                </div>

                {/* 4項目 */}
                <div className="grid grid-cols-2 gap-2 mb-3">

                  <div className="bg-[#2b2d4a] rounded-2xl p-3 text-center border border-white/10">
                    <p className="text-green-300 text-2xl font-black">
                      {savedData.baseCoin}
                    </p>

                    <p className="text-gray-300 text-xs font-bold mt-1">
                      素コイン
                    </p>
                  </div>

                  <div className="bg-[#2b2d4a] rounded-2xl p-3 text-center border border-white/10">
                    <p className="text-yellow-300 text-2xl font-black">
                      {savedData.resultCoin}
                    </p>

                    <p className="text-gray-300 text-xs font-bold mt-1">
                      リザルト
                    </p>
                  </div>

                  <div className="bg-[#2b2d4a] rounded-2xl p-3 text-center border border-white/10">
                    <p className="text-pink-300 text-xl font-black">
                      {Number(savedData.score).toLocaleString()}
                    </p>

                    <p className="text-gray-300 text-xs font-bold mt-1">
                      スコア
                    </p>
                  </div>

                  <div className="bg-[#2b2d4a] rounded-2xl p-3 text-center border border-white/10">
                    <p className="text-cyan-300 text-2xl font-black">
                      {Math.floor(savedData.time / 60)}:
                      {String(savedData.time % 60).padStart(2, "0")}
                    </p>

                    <p className="text-gray-300 text-xs font-bold mt-1">
                      経過時間
                    </p>
                  </div>

                </div>

                {/* コイン効率 */}
                <div className="bg-gradient-to-br from-yellow-400 to-orange-500 rounded-[24px] p-4 text-center mb-3 border-2 border-yellow-200">

                  <p className="text-sm font-black mb-1">
                    ⚡ コイン効率
                  </p>

                  <h2 className="text-4xl font-black leading-none">
                    {savedData.coinEfficiency.toLocaleString()}
                  </h2>

                  <p className="text-sm font-bold mt-1">
                    コイン / 分
                  </p>

                </div>

                {/* スコア効率 */}
                <div className="bg-gradient-to-br from-pink-400 to-purple-500 rounded-[24px] p-4 text-center mb-4 border-2 border-pink-200">

                  <p className="text-sm font-black mb-1">
                    ⭐ スコア効率
                  </p>

                  <h2 className="text-3xl font-black leading-none">
                    {savedData.scoreEfficiency.toLocaleString()}
                  </h2>

                  <p className="text-sm font-bold mt-1">
                    スコア / 分
                  </p>

                </div>

                {/* ボタン */}
                <div className="space-y-2">

                  <button
                    onClick={() => {
                      setShowResult(false);

                      setBaseCoin("");
                      setResultCoin("");
                      setScore("");

                      setTime(0);
                    }}
                    className="w-full bg-gradient-to-r from-pink-400 to-purple-500 rounded-2xl py-3 text-lg font-black"
                  >
                    次のプレイを記録
                  </button>

                  <button
                    onClick={() => setShowResult(false)}
                    className="w-full bg-[#2b2d4a] rounded-2xl py-3 text-lg font-black border border-white/10"
                  >
                    記録を終了
                  </button>

                </div>

              </div>

            ) : (

              <>

                {/* ツム選択 */}
<div className="mb-4">

  <p className="text-xs font-bold mb-2 text-gray-300">
    使用ツム
  </p>

  {/* 検索 */}
  <input
    type="text"
    value={search}
    onChange={(e) => setSearch(e.target.value)}
    placeholder="ツムを検索"
    className="w-full bg-[#2b3a5c] rounded-2xl p-3 text-sm font-bold outline-none border border-white/10 mb-3"
  />

  {/* ツム一覧 */}
  <div className="flex gap-2 flex-wrap max-h-[220px] overflow-y-auto pr-1">

    {filteredTsums.map((tsum) => (

      <button
        key={tsum.id}
        onClick={() => setSelectedTsum(tsum.name)}
        className={`px-3 py-2 rounded-2xl border transition font-bold text-xs ${
          selectedTsum === tsum.name
            ? "bg-cyan-400/20 border-cyan-300"
            : "bg-white/5 border-white/10"
        }`}
      >
        {tsum.name}
      </button>

    ))}

  </div>

</div>

  {/* スキルレベル */}
<div className="mb-4">

  <p className="text-xs font-bold mb-2 text-gray-300">
    スキルレベル
  </p>

  <div className="flex gap-2">

    {[1, 2, 3, 4, 5, 6].map((lv) => (

      <button
        key={lv}
        onClick={() => setSkillLevel(lv)}
        className={`flex-1 py-2 rounded-2xl text-sm font-black transition ${
          skillLevel === lv
            ? "bg-cyan-400 text-black"
            : "bg-[#2b3a5c] text-white"
        }`}
      >
        SL{lv}
      </button>

    ))}

  </div>

</div>

{/* 統計 */}
<div className="bg-[#17233b] border border-white/10 rounded-[28px] p-4 mb-4">

  <div className="flex justify-between items-center mb-3">

    <div>

      <h2 className="text-lg font-black">
        {selectedTsum}
      </h2>

      <p className="text-cyan-300 text-sm font-bold">
        SL{skillLevel}
      </p>

    </div>

    <p className="text-xs text-gray-400">
      {currentStats.length}プレイ
    </p>

  </div>

  <div className="grid grid-cols-2 gap-2">

    <div className="bg-[#2b3a5c] rounded-2xl p-3">

      <p className="text-xs text-gray-400 mb-1">
        平均素コイン
      </p>

      <p className="text-yellow-300 text-xl font-black">
        {averageCoin.toLocaleString()}
      </p>

    </div>

    <div className="bg-[#2b3a5c] rounded-2xl p-3">

      <p className="text-xs text-gray-400 mb-1">
        平均効率
      </p>

      <p className="text-cyan-300 text-xl font-black">
        {averageEfficiency.toLocaleString()}
      </p>

    </div>

    <div className="bg-[#2b3a5c] rounded-2xl p-3 col-span-2">

      <p className="text-xs text-gray-400 mb-1">
        最大スコア
      </p>

      <p className="text-pink-300 text-2xl font-black">
        {maxScore.toLocaleString()}
      </p>

    </div>

  </div>

</div>

 
                {/* メイン */}
                <div className="bg-[#17233b] border border-white/10 rounded-[28px] p-4 shadow-2xl">

                  {/* アイテム */}
                  <div className="mb-5">

                    <h2 className="text-xs font-black mb-3 text-gray-300">
                      使用アイテム
                    </h2>

                    <div className="grid grid-cols-2 gap-2">

                      <ItemToggle
                        label="+Score"
                        cost={500}
                        active={scoreItem}
                        setActive={setScoreItem}
                        color="#ffe95b"
                      />

                      <ItemToggle
                        label="+Coin"
                        cost={500}
                        active={coinItem}
                        setActive={setCoinItem}
                        color="#ffbe2e"
                      />

                      <ItemToggle
                        label="+Time"
                        cost={1000}
                        active={timeItem}
                        setActive={setTimeItem}
                        color="#9dff6d"
                      />

                      <ItemToggle
                        label="+Exp"
                        cost={500}
                        active={expItem}
                        setActive={setExpItem}
                        color="#7be8ff"
                      />

                      <ItemToggle
                        label="+Bomb"
                        cost={1500}
                        active={bombItem}
                        setActive={setBombItem}
                        color="#ff9d7b"
                      />

                      <ItemToggle
                        label="+5→4"
                        cost={1800}
                        active={item54}
                        setActive={setItem54}
                        color="#ffb4ff"
                      />

                      <ItemToggle
                        label="+Combo"
                        cost={1200}
                        active={comboItem}
                        setActive={setComboItem}
                        color="#ff9dd8"
                      />

                    </div>

                    {/* 合計 */}
                    <div className="mt-3 bg-[#2b3a5c] border border-yellow-300/20 rounded-2xl px-3 py-2 flex justify-between items-center">

                      <p className="text-[11px] text-gray-300 font-bold">
                        アイテム消費合計
                      </p>

                      <p className="text-yellow-300 text-sm font-black">
                        -{itemCost.toLocaleString()} コイン
                      </p>

                    </div>

                  </div>

                  {/* タイマー */}
                  <div className="mb-4">

                    <div className="bg-[#2b3a5c] rounded-2xl p-3 border border-white/10">

                      <h2 className="text-3xl font-black text-center mb-3">
                        {Math.floor(time / 60)}:
                        {String(time % 60).padStart(2, "0")}
                      </h2>

                      <div className="flex gap-2">

                        <button
                          onClick={() =>
                            setIsRunning(!isRunning)
                          }
                          className={`flex-1 rounded-2xl py-2 text-sm font-black transition ${
                            isRunning
                              ? "bg-red-500"
                              : "bg-green-500"
                          }`}
                        >
                          {isRunning ? "⏸ 停止" : "▶ 開始"}
                        </button>

                        <button
                          onClick={() => {
                            setIsRunning(false);
                            setTime(0);
                          }}
                          className="bg-gray-500 rounded-2xl px-4 text-sm font-black"
                        >
                          🔄
                        </button>

                      </div>

                    </div>

                  </div>

                  {/* 入力 */}
                  <div className="space-y-3">

                    <input
                      type="number"
                      value={baseCoin}
                      onChange={(e) =>
                        setBaseCoin(e.target.value)
                      }
                      placeholder="🪙素コイン"
                      className="w-full bg-[#2b3a5c] rounded-2xl p-3 text-sm font-bold outline-none border border-white/10"
                    />

                    <input
                      type="number"
                      value={resultCoin}
                      onChange={(e) =>
                        setResultCoin(e.target.value)
                      }
                      placeholder="💰リザルトコイン数"
                      className="w-full bg-[#2b3a5c] rounded-2xl p-3 text-sm font-bold outline-none border border-white/10"
                    />

                    <input
                      type="number"
                      value={score}
                      onChange={(e) =>
                        setScore(e.target.value)
                      }
                      placeholder="⭐️スコア"
                      className="w-full bg-[#2b3a5c] rounded-2xl p-3 text-sm font-bold outline-none border border-white/10"
                    />

                  </div>

                  {/* 保存ボタン */}
                  <button
                    onClick={saveHistory}
                    className="w-full mt-5 bg-cyan-500 hover:bg-cyan-400 transition rounded-2xl py-3 text-sm font-black text-black"
                  >
                    記録を保存
                  </button>

                </div>

              </>

            )}

          </>

        )}

       {/* 履歴 */}
{tab === "history" && (

  <div>

    {/* 全削除ボタン */}
    {history.length > 0 && (

      <button
        onClick={() => {
          const ok = window.confirm(
            "履歴をすべて削除しますか？"
          );

          if (ok) {
            setHistory([]);
            localStorage.removeItem("tsum-history");
          }
        }}
        className="w-full mb-3 bg-red-500 hover:bg-red-400 transition rounded-2xl py-3 text-sm font-black"
      >
        履歴を全削除
      </button>

    )}

    <div className="space-y-3">

      {history.length === 0 && (
        

        <div className="bg-[#17233b] rounded-2xl p-6 text-center text-gray-400">
          履歴がありません
        </div>

      )}

      {history.map((play, index) => (

        <div
          key={index}
          className="bg-[#17233b] border border-white/10 rounded-2xl p-4"
        >

          <div className="flex justify-between mb-2">

            <p className="font-black text-sm">
              {play.tsum}
            </p>

            <div className="text-right">

              <p className="text-cyan-300 font-bold text-xs">
                コイン効率
              </p>

              <p className="text-cyan-200 font-black text-sm">
                {play.coinEfficiency.toLocaleString()}
                /分
              </p>

              <p className="text-pink-300 font-bold text-xs mt-2">
                スコア効率
              </p>

              <p className="text-pink-200 font-black text-sm">
                {play.scoreEfficiency.toLocaleString()}
                /分
              </p>

            </div>

          </div>

          <p className="text-xs text-gray-300">
            素コイン: {play.baseCoin}
          </p>

          <p className="text-xs text-gray-300">
            リザルト: {play.resultCoin}
          </p>

          <p className="text-xs text-gray-300">
            スコア: {play.score}
          </p>

          <p className="text-xs text-gray-300">
            時間: {play.time}秒
          </p>

          <p className="text-xs text-gray-300">
            アイテム消費: -{play.itemCost}
          </p>

          <p className="text-[10px] text-gray-500 mt-2">
            {play.date}
          </p>

          {/* 個別削除 */}
          <button
            onClick={() => {
              const newHistory =
                history.filter(
                  (_, i) => i !== index
                );

              setHistory(newHistory);
            }}
            className="w-full mt-3 bg-red-500/20 hover:bg-red-500/40 border border-red-400/20 transition rounded-xl py-2 text-xs font-black text-red-300"
          >
            この履歴を削除
          </button>

        </div>

      ))}

    </div>

  </div>

)}

      </div>

    </div>
  );
}

export default App;