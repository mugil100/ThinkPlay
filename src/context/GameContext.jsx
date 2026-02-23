import React, { createContext, useContext, useState, useRef, useCallback } from 'react';

const GameContext = createContext();

const makeActivityMap = (defaultVal = 0) => ({
  pattern: defaultVal,
  sorting: defaultVal,
  sequencing: defaultVal,
});

export const GameProvider = ({ children }) => {
  // ── Legacy ──────────────────────────────────────────────────────────
  const [score, setScore] = useState(0);
  const [currentLevel, setCurrentLevel] = useState(1);
  const [settings, setSettings] = useState({ soundEnabled: true, highContrast: false });

  // ── 🧠 Engagement & Comfort ─────────────────────────────────────────
  // Time on task per activity (seconds)
  const [timeOnTask, setTimeOnTask] = useState(makeActivityMap(0));
  // { activity: { completed, total } }
  const [completionRate, setCompletionRate] = useState({
    pattern: { completed: 0, total: 0 },
    sorting: { completed: 0, total: 0 },
    sequencing: { completed: 0, total: 0 },
  });
  // Running list of idle gap durations (ms) per activity
  const [idleTimes, setIdleTimes] = useState(makeActivityMap([]));
  const lastInteractRef = useRef({}); // activity -> timestamp

  // ── 🖱️ Interaction Behavior ─────────────────────────────────────────
  // Drag attempts per activity (total drags, including wrong ones)
  const [attemptCounts, setAttemptCounts] = useState(makeActivityMap(0));
  // Invalid drops (item snapped back) per activity
  const [bounceBacks, setBounceBacks] = useState(makeActivityMap(0));
  // Input type used (approximate from pointer events)
  const [inputPreference, setInputPreference] = useState({ mouse: 0, keyboard: 0, touch: 0 });

  // ── 🎨 Sensory & UI Comfort ──────────────────────────────────────────
  // How many times sound was toggled
  const [soundToggles, setSoundToggles] = useState(0);
  // Seconds spent on each page
  const [screenTimes, setScreenTimes] = useState({ home: 0, game: 0, analytics: 0 });
  const screenEnterRef = useRef(null); // timestamp when current screen was entered
  const currentScreenRef = useRef(null);

  // ── 🧩 Learning & Estimation ─────────────────────────────────────────
  // Per-activity array of round outcomes (true/false) for trend
  const [roundAccuracy, setRoundAccuracy] = useState(makeActivityMap([]));
  // How many times each activity was started/replayed
  const [repeatCount, setRepeatCount] = useState(makeActivityMap(0));

  // ─── Helper: log idle gap ────────────────────────────────────────────
  const recordIdle = useCallback((activity) => {
    const now = Date.now();
    const last = lastInteractRef.current[activity];
    if (last) {
      const gap = now - last;
      if (gap > 1500) { // only count pauses > 1.5s as real idle
        setIdleTimes(prev => ({
          ...prev,
          [activity]: [...prev[activity], gap],
        }));
      }
    }
    lastInteractRef.current[activity] = now;
  }, []);

  // ─── Helper: log a drag attempt ──────────────────────────────────────
  const logAttempt = useCallback((activity, inputType = 'mouse') => {
    recordIdle(activity);
    setAttemptCounts(prev => ({ ...prev, [activity]: prev[activity] + 1 }));
    setInputPreference(prev => ({ ...prev, [inputType]: prev[inputType] + 1 }));
  }, [recordIdle]);

  // ─── Helper: log a bounce-back (wrong drop) ──────────────────────────
  const logBounce = useCallback((activity) => {
    setBounceBacks(prev => ({ ...prev, [activity]: prev[activity] + 1 }));
  }, []);

  // ─── Helper: log round start (when activity mounts / play again) ─────
  const logRoundStart = useCallback((activity) => {
    setCompletionRate(prev => ({
      ...prev,
      [activity]: { ...prev[activity], total: prev[activity].total + 1 },
    }));
    setRepeatCount(prev => ({ ...prev, [activity]: prev[activity] + 1 }));
    lastInteractRef.current[activity] = Date.now();
  }, []);

  // ─── Helper: log round completion ────────────────────────────────────
  const logRoundDone = useCallback((activity, correct = true) => {
    setCompletionRate(prev => ({
      ...prev,
      [activity]: { ...prev[activity], completed: prev[activity].completed + 1 },
    }));
    setRoundAccuracy(prev => ({
      ...prev,
      [activity]: [...prev[activity], correct ? 1 : 0],
    }));
  }, []);

  // ─── Helper: log time on task (call when leaving an activity tab) ────
  const logTimeOnTask = useCallback((activity, seconds) => {
    setTimeOnTask(prev => ({ ...prev, [activity]: prev[activity] + seconds }));
  }, []);

  // ─── Helper: track screen time ───────────────────────────────────────
  const enterScreen = useCallback((screen) => {
    // Close previous screen
    if (currentScreenRef.current && screenEnterRef.current) {
      const elapsed = Math.round((Date.now() - screenEnterRef.current) / 1000);
      setScreenTimes(prev => ({
        ...prev,
        [currentScreenRef.current]: prev[currentScreenRef.current] + elapsed,
      }));
    }
    currentScreenRef.current = screen;
    screenEnterRef.current = Date.now();
  }, []);

  // ─── Helper: sound toggle ────────────────────────────────────────────
  const toggleSound = useCallback(() => {
    setSettings(prev => ({ ...prev, soundEnabled: !prev.soundEnabled }));
    setSoundToggles(prev => prev + 1);
  }, []);

  // ─── Reset all analytics ─────────────────────────────────────────────
  const resetAnalytics = useCallback(() => {
    setTimeOnTask(makeActivityMap(0));
    setCompletionRate({
      pattern: { completed: 0, total: 0 },
      sorting: { completed: 0, total: 0 },
      sequencing: { completed: 0, total: 0 },
    });
    setIdleTimes(makeActivityMap([]));
    setAttemptCounts(makeActivityMap(0));
    setBounceBacks(makeActivityMap(0));
    setInputPreference({ mouse: 0, keyboard: 0, touch: 0 });
    setSoundToggles(0);
    setScreenTimes({ home: 0, game: 0, analytics: 0 });
    setRoundAccuracy(makeActivityMap([]));
    setRepeatCount(makeActivityMap(0));
    setScore(0);
    lastInteractRef.current = {};
  }, []);

  const value = {
    // legacy
    score, setScore, currentLevel, setCurrentLevel, settings, setSettings,
    // analytics state
    timeOnTask, completionRate, idleTimes, attemptCounts,
    bounceBacks, inputPreference, soundToggles, screenTimes,
    roundAccuracy, repeatCount,
    // helpers
    logAttempt, logBounce, logRoundStart, logRoundDone,
    logTimeOnTask, enterScreen, toggleSound, resetAnalytics,
  };

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
};

export const useGame = () => {
  const context = useContext(GameContext);
  if (!context) throw new Error('useGame must be used within a GameProvider');
  return context;
};
