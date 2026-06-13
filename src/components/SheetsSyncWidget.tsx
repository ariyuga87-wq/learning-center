import React, { useState, useEffect } from 'react';
import { TabmusakeDB } from '../services/db';
import { Check, Loader2, Database, ShieldCheck, Cpu } from 'lucide-react';

export default function SheetsSyncWidget() {
  const [syncState, setSyncState] = useState<'idle' | 'syncing' | 'error' | 'success'>('success');
  const [syncMessage, setSyncMessage] = useState<string>('Tersambung ke Cloud Firebase');
  const [lastSync, setLastSync] = useState<string | null>(new Date().toISOString());

  useEffect(() => {
    // Subscribe to sync status changes
    const unsubStatus = TabmusakeDB.subscribeSyncStatus((status, msg) => {
      setSyncState(status);
      if (msg) setSyncMessage(msg);
      
      const info = TabmusakeDB.getSyncStatus();
      setLastSync(info.lastSyncTime);
    });

    // Subscribe to data change events
    const unsubData = TabmusakeDB.subscribeDataChange(() => {
      const info = TabmusakeDB.getSyncStatus();
      setLastSync(info.lastSyncTime);
    });

    return () => {
      unsubStatus();
      unsubData();
    };
  }, []);

  return (
    <div className="bg-zinc-950 border border-zinc-800 rounded-xl overflow-hidden shadow-lg font-sans">
      {/* HEADER BAR */}
      <div className="p-3 bg-zinc-900 border-b border-zinc-800 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <Database className="h-4 w-4 text-amber-500 shrink-0" />
          <span className="text-[11px] font-bold uppercase tracking-widest text-zinc-300 font-mono">
            CLOUD DATABASE FIREBASE
          </span>
        </div>
        
        {/* Sync state badge */}
        <div className="flex items-center gap-1.5">
          {syncState === 'syncing' ? (
            <span className="flex items-center gap-1 text-[10px] text-yellow-500 font-mono bg-yellow-500/10 px-2 py-0.5 rounded-full">
              <Loader2 className="h-3 w-3 animate-spin" />
              Menyinkronkan
            </span>
          ) : (
            <span className="flex items-center gap-1 text-[10px] text-emerald-400 font-mono bg-emerald-500/10 px-2 py-0.5 rounded-full">
              <Check className="h-3 w-3" />
              TERHUBUNG
            </span>
          )}
        </div>
      </div>

      {/* CONTENT INNER */}
      <div className="p-4 space-y-3">
        <div className="space-y-3">
          {/* Sync Information display */}
          <div className="bg-zinc-900/50 p-2.5 rounded-lg border border-zinc-800 flex flex-col gap-1.5">
            <div className="flex justify-between text-[11px] text-zinc-450">
              <span className="text-zinc-400">Database Engine:</span>
              <strong className="text-amber-500 font-mono flex items-center gap-1">
                <Cpu className="h-3 w-3 inline" />
                Firestore Spark Plan
              </strong>
            </div>

            <div className="flex justify-between text-[11px] text-zinc-450">
              <span className="text-zinc-400">Status Penyimpanan:</span>
              <strong className="text-emerald-400 flex items-center gap-1">
                <ShieldCheck className="h-3 w-3 inline" />
                Otomatis & Real-time
              </strong>
            </div>

            {lastSync && (
              <div className="flex justify-between text-[11px] text-zinc-455">
                <span className="text-zinc-400">Penyelarasan Terakhir:</span>
                <strong className="text-zinc-200">{new Date(lastSync).toLocaleTimeString()}</strong>
              </div>
            )}
          </div>

          <p className="text-[11px] text-zinc-500 leading-relaxed text-center">
            Penyimpanan data siswa, nilai Quizizz, dan XP berjalan aman secara real-time ke Cloud Firebase di latar belakang tanpa popup peramban.
          </p>
        </div>
      </div>
    </div>
  );
}
