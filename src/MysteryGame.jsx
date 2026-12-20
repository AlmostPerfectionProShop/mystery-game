import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const BroadcastInput = ({ id, placeholder, value, onChange, type = "text", className = "" }) => (
  <input
    id={id}
    type={type}
    placeholder={placeholder}
    value={value}
    onChange={onChange}
    className={`w-full rounded-md border border-yellow-500/40 bg-slate-900/90 px-3 py-2 text-white placeholder-slate-400 focus:border-yellow-400 focus:outline-none focus:ring-2 focus:ring-yellow-500/40 ${className}`}
  />
);

export default function App() {
  const [weekNumber, setWeekNumber] = useState(16);
  const [minScore, setMinScore] = useState(125);
  const [prizes, setPrizes] = useState({ g1: 214, g2: 214, g3: 214, series: 560 });
  const [drawnScores, setDrawnScores] = useState({ g1: null, g2: null, g3: null });
  const [isDrawing, setIsDrawing] = useState({ g1: false, g2: false, g3: false });
  const [showSetup, setShowSetup] = useState(true);
  const [showSettings, setShowSettings] = useState(false);

  // Controls the zoomed-in spotlight overlay
  const [zoomGame, setZoomGame] = useState(null);
  const zoomTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (zoomTimerRef.current) clearTimeout(zoomTimerRef.current);
    };
  }, []);

  const randomScore = () => Math.floor(Math.random() * (300 - minScore + 1)) + minScore;

  const dismissZoom = () => {
    if (zoomTimerRef.current) clearTimeout(zoomTimerRef.current);
    setZoomGame(null);
  };

  const drawGame = (gameKey) => {
    if (zoomTimerRef.current) clearTimeout(zoomTimerRef.current);
    setZoomGame(gameKey);
    setIsDrawing((prev) => ({ ...prev, [gameKey]: true }));

    let frame = 0;
    const interval = setInterval(() => {
      const score = randomScore();
      setDrawnScores((prev) => ({ ...prev, [gameKey]: score }));
      frame++;
      if (frame >= 30) {
        clearInterval(interval);
        setIsDrawing((prev) => ({ ...prev, [gameKey]: false }));
        // Hold the zoomed number for 30 seconds, then return to normal view
        zoomTimerRef.current = setTimeout(() => {
          setZoomGame(null);
        }, 30000);
      }
    }, 100);
  };

  const reset = () => {
    dismissZoom();
    setDrawnScores({ g1: null, g2: null, g3: null });
    setShowSettings(false);
  };

  const canDraw = (key) => {
    if (key === "g1") return drawnScores.g1 === null;
    if (key === "g2") return drawnScores.g1 !== null && drawnScores.g2 === null;
    if (key === "g3") return drawnScores.g2 !== null && drawnScores.g3 === null;
    return false;
  };

  const seriesTotal =
    drawnScores.g1 !== null && drawnScores.g2 !== null && drawnScores.g3 !== null
      ? drawnScores.g1 + drawnScores.g2 + drawnScores.g3
      : null;

  const gameSlots = [
    { key: 'g1', label: 'GAME 1', left: '13.8%', width: '21.8%', prizeLeft: '27.2%' },
    { key: 'g2', label: 'GAME 2', left: '38.8%', width: '21.8%', prizeLeft: '52.1%' },
    { key: 'g3', label: 'GAME 3', left: '63.9%', width: '21.8%', prizeLeft: '76.8%' },
  ];

  // --- SETUP SCREEN ---
  if (showSetup) {
    return (
      <div
        className="relative flex min-h-screen items-center justify-center bg-slate-950 p-4 text-white"
        style={{
          backgroundImage: "url('/MysteryGameBackground.jpeg')",
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm" />

        <div className="relative z-10 w-full max-w-md rounded-2xl border-2 border-yellow-500/60 bg-slate-900/90 p-8 shadow-2xl">
          <h1 className="mb-1 text-center text-3xl font-black uppercase tracking-wide text-yellow-400">
            TNC All Stars
          </h1>
          <p className="mb-6 text-center text-sm font-semibold uppercase tracking-widest text-slate-300">
            Mystery Game Setup
          </p>

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="weekNumber" className="mb-1 block text-xs font-bold uppercase tracking-wider text-yellow-400">
                  Week #
                </label>
                <BroadcastInput
                  id="weekNumber"
                  type="number"
                  value={weekNumber}
                  onChange={(e) => setWeekNumber(e.target.value)}
                />
              </div>
              <div>
                <label htmlFor="minScore" className="mb-1 block text-xs font-bold uppercase tracking-wider text-yellow-400">
                  Min Score
                </label>
                <BroadcastInput
                  id="minScore"
                  type="number"
                  value={minScore}
                  onChange={(e) => setMinScore(Number(e.target.value))}
                />
              </div>
            </div>

            <div className="border-t border-slate-700 pt-4">
              <h2 className="mb-3 text-center text-sm font-bold uppercase tracking-widest text-slate-200">
                Prize Amounts ($)
              </h2>
              <div className="grid grid-cols-2 gap-3">
                {['g1', 'g2', 'g3', 'series'].map((key) => (
                  <div key={key}>
                    <label
                      htmlFor={`prize-${key}`}
                      className="mb-1 block text-xs font-semibold uppercase text-slate-300"
                    >
                      {key === 'series' ? 'Mystery Series' : `Game ${key[1]}`}
                    </label>
                    <BroadcastInput
                      id={`prize-${key}`}
                      type="number"
                      value={prizes[key]}
                      onChange={(e) => setPrizes((p) => ({ ...p, [key]: Number(e.target.value) }))}
                    />
                  </div>
                ))}
              </div>
            </div>

            <button
              onClick={() => setShowSetup(false)}
              className="mt-6 w-full rounded-lg border-2 border-yellow-400 bg-gradient-to-b from-red-600 to-red-800 py-3 text-lg font-black uppercase tracking-wider text-white shadow-lg transition hover:from-red-500 hover:to-red-700 active:scale-95"
            >
              Launch Broadcast
            </button>
          </div>
        </div>
      </div>
    );
  }

  // --- MAIN 16:9 BROADCAST DRAWING SCREEN ---
  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-black p-2">
      <div
        className="relative aspect-video w-full max-w-[1600px] overflow-hidden rounded-lg shadow-2xl select-none"
        style={{
          backgroundImage: "url('/MysteryGameBackground.jpeg')",
          backgroundSize: '100% 100%',
          backgroundPosition: 'center',
        }}
      >
        {/* WEEK BADGE */}
        <div
          className="absolute flex items-center justify-center"
          style={{ top: '26.9%', left: '41%', width: '18%', height: '4.6%' }}
        >
          <span className="text-[1.9vw] font-black uppercase leading-none tracking-wider text-white drop-shadow-[0_2px_5px_rgba(0,0,0,0.95)] lg:text-[26px]">
            WEEK {weekNumber}
          </span>
        </div>

        {/* GAME 1, 2, 3 OVERLAYS */}
        {gameSlots.map(({ key, label, left, width, prizeLeft }) => (
          <React.Fragment key={key}>
            {/* Prize Amount */}
            <div
              className="absolute flex items-center justify-start"
              style={{ top: '41.6%', left: prizeLeft, width: '9%', height: '5.2%' }}
            >
              <span className="text-[2.2vw] font-black leading-none tracking-tight text-[#1e1b18] drop-shadow-[0_1px_0_rgba(255,235,170,0.45)] lg:text-[28px]">
                {prizes[key]}
              </span>
            </div>

            {/* Drawn Score */}
            <div
              className="absolute flex flex-col items-center justify-center"
              style={{ top: '46.5%', left, width, height: '16.5%' }}
            >
              <div className="flex h-full w-full items-center justify-center">
                {isDrawing[key] ? (
                  <motion.span
                    key={`draw-${drawnScores[key]}`}
                    initial={{ opacity: 0.7, scale: 0.92 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.08 }}
                    className="text-[7.2vw] font-black leading-none tracking-tight text-sky-300 drop-shadow-[0_4px_12px_rgba(0,0,0,0.95)] lg:text-[110px]"
                  >
                    {drawnScores[key] !== null ? drawnScores[key] : '--'}
                  </motion.span>
                ) : drawnScores[key] !== null ? (
                  <motion.span
                    initial={{ opacity: 0, scale: 0.7 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.45, type: 'spring', stiffness: 120 }}
                    className="text-[7.5vw] font-black leading-none tracking-tight text-white drop-shadow-[0_5px_16px_rgba(56,189,248,0.85)] lg:text-[116px]"
                  >
                    {drawnScores[key]}
                  </motion.span>
                ) : (
                  <span className="text-[4.2vw] font-bold text-white/25 lg:text-6xl">---</span>
                )}
              </div>
            </div>

            {/* Draw Button */}
            {drawnScores[key] === null && (
              <div
                className="absolute flex items-center justify-center"
                style={{ top: '58.5%', left, width, height: '5.5%' }}
              >
                <button
                  onClick={() => drawGame(key)}
                  disabled={!canDraw(key) || isDrawing[key]}
                  className="w-[78%] rounded-full border border-yellow-400/90 bg-gradient-to-b from-red-600 to-red-800 py-[0.35vw] text-[1.05vw] font-black uppercase tracking-wider text-white shadow-[0_3px_10px_rgba(0,0,0,0.7)] transition hover:from-red-500 hover:to-red-700 disabled:cursor-not-allowed disabled:opacity-35 lg:py-1.5 lg:text-sm"
                >
                  {isDrawing[key] ? 'Drawing...' : `Draw ${label}`}
                </button>
              </div>
            )}
          </React.Fragment>
        ))}

        {/* MYSTERY SERIES PRIZE */}
        <div
          className="absolute flex items-center justify-start"
          style={{ top: '73.5%', left: '52.2%', width: '12%', height: '5.2%' }}
        >
          <span className="text-[2.3vw] font-black leading-none tracking-tight text-[#1e1b18] drop-shadow-[0_1px_0_rgba(255,235,170,0.45)] lg:text-[29px]">
            {prizes.series}
          </span>
        </div>

        {/* MYSTERY SERIES TOTAL SCORE */}
        <div
          className="absolute flex items-center justify-center"
          style={{ top: '79.2%', left: '35%', width: '30%', height: '15%' }}
        >
          {seriesTotal !== null ? (
            <motion.span
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, type: 'spring', stiffness: 100, delay: 0.15 }}
              className="text-[7.8vw] font-black leading-none tracking-tight text-yellow-400 drop-shadow-[0_5px_16px_rgba(0,0,0,0.95)] lg:text-[124px]"
            >
              {seriesTotal}
            </motion.span>
          ) : (
            <span className="text-[4.2vw] font-bold text-white/25 lg:text-6xl">---</span>
          )}
        </div>

        {/* CONTROL BUTTONS */}
        <div className="absolute bottom-[0.8%] left-1/2 flex -translate-x-1/2 items-center gap-3 opacity-80 transition hover:opacity-100">
          <button
            onClick={reset}
            className="rounded-md border border-red-400/70 bg-red-900/80 px-3 py-1 text-[0.9vw] font-bold uppercase tracking-wider text-white shadow backdrop-blur-sm transition hover:bg-red-700 lg:text-xs"
          >
            Reset
          </button>
          <button
            onClick={() => setShowSettings(true)}
            className="rounded-md border border-yellow-400/70 bg-slate-900/85 px-3 py-1 text-[0.9vw] font-bold uppercase tracking-wider text-yellow-300 shadow backdrop-blur-sm transition hover:bg-slate-800 lg:text-xs"
          >
            Edit Week / Prizes
          </button>
        </div>

        {/* ZOOM SPOTLIGHT OVERLAY (Holds for 30s, tap anywhere to dismiss early) */}
        <AnimatePresence>
          {zoomGame && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              onClick={dismissZoom}
              className="absolute inset-0 z-40 flex cursor-pointer items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
            >
              {zoomGame === 'g3' ? (
                /* DUAL SPOTLIGHT FOR GAME 3 + MYSTERY SERIES */
                <motion.div
                  initial={{ scale: 0.35, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.35, opacity: 0 }}
                  transition={{ duration: 0.35, type: 'spring', stiffness: 180, damping: 20 }}
                  className="flex flex-col items-center"
                >
                  <div className="flex flex-row items-stretch justify-center gap-6 lg:gap-10">
                    {/* GAME 3 CARD */}
                    <div className="flex min-w-[34vw] flex-col items-center justify-center rounded-3xl border-4 border-yellow-400/90 bg-gradient-to-b from-slate-900/95 via-slate-950/95 to-black/95 px-10 py-8 shadow-[0_0_70px_rgba(56,189,248,0.3)] lg:min-w-[420px] lg:px-14 lg:py-10">
                      <span className="text-[2.4vw] font-black uppercase tracking-[0.2em] text-yellow-400 lg:text-3xl">
                        GAME 3
                      </span>
                      <span className="mt-2 rounded-full bg-gradient-to-r from-amber-500 via-yellow-300 to-amber-500 px-5 py-1 text-[1.6vw] font-black text-[#1e1b18] shadow lg:text-xl">
                        PRIZE: ${prizes.g3}
                      </span>
                      <span
                        className={`mt-4 text-[12vw] font-black leading-none tracking-tight lg:text-[170px] ${
                          isDrawing.g3
                            ? 'text-sky-300 drop-shadow-[0_6px_25px_rgba(56,189,248,0.8)]'
                            : 'text-white drop-shadow-[0_8px_35px_rgba(250,204,21,0.5)]'
                        }`}
                      >
                        {drawnScores.g3 !== null ? drawnScores.g3 : '--'}
                      </span>
                    </div>

                    {/* MYSTERY SERIES CARD */}
                    <div className="flex min-w-[34vw] flex-col items-center justify-center rounded-3xl border-4 border-yellow-400 bg-gradient-to-b from-slate-900/95 via-slate-950/95 to-black/95 px-10 py-8 shadow-[0_0_80px_rgba(250,204,21,0.4)] lg:min-w-[420px] lg:px-14 lg:py-10">
                      <span className="text-[2.4vw] font-black uppercase tracking-[0.2em] text-yellow-400 lg:text-3xl">
                        MYSTERY SERIES
                      </span>
                      <span className="mt-2 rounded-full bg-gradient-to-r from-amber-500 via-yellow-300 to-amber-500 px-5 py-1 text-[1.6vw] font-black text-[#1e1b18] shadow lg:text-xl">
                        PRIZE: ${prizes.series}
                      </span>
                      {!isDrawing.g3 && seriesTotal !== null ? (
                        <motion.span
                          initial={{ opacity: 0, scale: 0.5 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ duration: 0.5, type: 'spring', stiffness: 140 }}
                          className="mt-4 text-[12vw] font-black leading-none tracking-tight text-yellow-400 drop-shadow-[0_8px_35px_rgba(250,204,21,0.85)] lg:text-[170px]"
                        >
                          {seriesTotal}
                        </motion.span>
                      ) : (
                        <span className="mt-4 text-[10vw] font-bold leading-none text-white/25 lg:text-[140px]">
                          ---
                        </span>
                      )}
                    </div>
                  </div>
                  <span className="mt-5 text-xs font-semibold uppercase tracking-widest text-slate-300">
                    {isDrawing.g3 ? 'Drawing Game 3...' : 'Tap anywhere to return'}
                  </span>
                </motion.div>
              ) : (
                /* SINGLE SPOTLIGHT FOR GAME 1 & GAME 2 */
                <motion.div
                  initial={{ scale: 0.35, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.35, opacity: 0 }}
                  transition={{ duration: 0.35, type: 'spring', stiffness: 180, damping: 20 }}
                  className="flex flex-col items-center justify-center rounded-3xl border-4 border-yellow-400/90 bg-gradient-to-b from-slate-900/95 via-slate-950/95 to-black/95 px-16 py-10 shadow-[0_0_80px_rgba(250,204,21,0.35)]"
                >
                  <span className="text-[3vw] font-black uppercase tracking-[0.2em] text-yellow-400 lg:text-4xl">
                    GAME {zoomGame[1]}
                  </span>
                  <span className="mt-2 rounded-full bg-gradient-to-r from-amber-500 via-yellow-300 to-amber-500 px-6 py-1 text-[2vw] font-black text-[#1e1b18] shadow lg:text-2xl">
                    PRIZE: ${prizes[zoomGame]}
                  </span>
                  <span
                    className={`mt-4 text-[18vw] font-black leading-none tracking-tight lg:text-[260px] ${
                      isDrawing[zoomGame]
                        ? 'text-sky-300 drop-shadow-[0_6px_25px_rgba(56,189,248,0.8)]'
                        : 'text-white drop-shadow-[0_8px_35px_rgba(250,204,21,0.7)]'
                    }`}
                  >
                    {drawnScores[zoomGame] !== null ? drawnScores[zoomGame] : '--'}
                  </span>
                  <span className="mt-4 text-xs font-semibold uppercase tracking-widest text-slate-400">
                    {isDrawing[zoomGame] ? 'Drawing...' : 'Tap anywhere to return'}
                  </span>
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* EDIT WEEK & PRIZES MODAL */}
        {showSettings && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          >
            <div className="w-full max-w-md rounded-2xl border-2 border-yellow-500/70 bg-slate-900 p-6 text-white shadow-2xl">
              <h2 className="mb-5 text-center text-2xl font-black uppercase tracking-wide text-yellow-400">
                Edit Week &amp; Prizes
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase text-slate-300">Week #</label>
                  <BroadcastInput
                    type="number"
                    value={weekNumber}
                    onChange={(e) => setWeekNumber(e.target.value)}
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {['g1', 'g2', 'g3', 'series'].map((key) => (
                    <div key={key}>
                      <label className="mb-1 block text-xs font-bold uppercase text-slate-300">
                        {key === 'series' ? 'Mystery Series ($)' : `Game ${key[1]} ($)`}
                      </label>
                      <BroadcastInput
                        type="number"
                        value={prizes[key]}
                        onChange={(e) => setPrizes((p) => ({ ...p, [key]: Number(e.target.value) }))}
                      />
                    </div>
                  ))}
                </div>
              </div>
              <button
                onClick={() => setShowSettings(false)}
                className="mt-6 w-full rounded-lg border-2 border-yellow-400 bg-gradient-to-b from-blue-600 to-blue-800 py-2.5 text-sm font-black uppercase tracking-wider text-white hover:from-blue-500 hover:to-blue-700"
              >
                Save &amp; Close
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
