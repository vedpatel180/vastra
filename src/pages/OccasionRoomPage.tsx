import React, { Suspense, lazy, useState } from 'react';
import { ThumbsUp } from 'lucide-react';
import { getFriendsSync } from '../data/api';
import { useStore } from '../context/StoreContext';
import { useTheme } from '../context/ThemeContext';
import { ErrorBoundary } from '../components/ErrorBoundary';
import type { GarmentType } from '../types';

const OccasionRoom3D = lazy(() => import('../components/3d/OccasionRoom3D'));

const PALETTE_SWATCHES = [
  { name: 'Sindoor Crimson', hex: '#A62639' },
  { name: 'Ivory', hex: '#EAE4D7' },
  { name: 'Charcoal', hex: '#2C2B29' },
  { name: 'Forest Sage', hex: '#3D5A4C' },
  { name: 'Indigo', hex: '#283D5B' },
  { name: 'Ochre Gold', hex: '#C8A464' },
  { name: 'Sandstone', hex: '#C8BFA9' },
  { name: 'Espresso', hex: '#422C22' },
];

const OUTFIT_TYPES: GarmentType[] = ['saree', 'kurta', 'jacket', 'dress', 'shirt'];

export function OccasionRoomPage() {
  const participants = getFriendsSync();
  const { occasionRoom, updateOccasionChoice, toggleOccasionVote } = useStore();
  const { theme } = useTheme();
  const [selectedId, setSelectedId] = useState(participants[0].id);

  const selectedParticipant =
    participants.find((p) => p.id === selectedId) ?? participants[0];
  const currentChoice = occasionRoom.choices[selectedParticipant.id];
  const currentVotes = occasionRoom.votes[selectedParticipant.id] ?? [];
  const hasVoted = currentVotes.includes('You');

  return (
    <main className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-10 lg:py-14 space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#1A1918]/10 dark:border-[#F3F2EE]/10 pb-6">
        <div>
          <p className="text-xs uppercase tracking-[0.12em] text-[#A62639] dark:text-[#D94F62]">
            Shared 3D Styling Room · {occasionRoom.paletteTheme}
          </p>
          <h1 className="mt-2 font-display text-4xl sm:text-5xl font-medium text-[#1A1918] dark:text-[#F3F2EE]">
            {occasionRoom.occasionTitle}
          </h1>
        </div>
        <p className="text-xs text-[#5F5C56] dark:text-[#A9A59E] max-w-xs">
          Coordinate colours across everyone&apos;s outfit in real time and vote on your favourite combinations.
        </p>
      </div>

      {/* 3D Room Canvas */}
      <div className="w-full h-[420px] sm:h-[500px] border border-[#1A1918]/12 dark:border-[#F3F2EE]/12 overflow-hidden">
        <ErrorBoundary
          fallback={
            <div className="w-full h-full flex items-center justify-center bg-[#EFECE6] dark:bg-[#1A1A18] p-6 text-sm text-[#5F5C56]">
              3D room unavailable — use the look selector below.
            </div>
          }
        >
          <Suspense
            fallback={
              <div className="w-full h-full flex items-center justify-center bg-[#EFECE6] dark:bg-[#1A1A18] text-sm text-[#5F5C56]">
                Entering 3D Occasion Room...
              </div>
            }
          >
            <OccasionRoom3D
              participants={participants}
              occasionRoom={occasionRoom}
              selectedId={selectedId}
              onSelect={setSelectedId}
              isDark={theme === 'dark'}
            />
          </Suspense>
        </ErrorBoundary>
      </div>

      {/* Participant Strip & Active Editor */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {participants.map((p) => {
            const choice = occasionRoom.choices[p.id];
            const votes = occasionRoom.votes[p.id] ?? [];
            const votedByYou = votes.includes('You');
            const isSel = p.id === selectedId;
            return (
              <div
                key={p.id}
                className={`p-4 border transition-colors bg-[#FFFFFF] dark:bg-[#1A1A18] ${
                  isSel
                    ? 'border-[#A62639] dark:border-[#D94F62]'
                    : 'border-[#1A1918]/12 dark:border-[#F3F2EE]/12'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedId(p.id)}
                    className="text-left cursor-pointer"
                  >
                    <p className="font-medium text-sm text-[#1A1918] dark:text-[#F3F2EE]">
                      {p.name} <span className="text-xs font-normal text-[#5F5C56] dark:text-[#A9A59E]">· {p.role}</span>
                    </p>
                    <p className="mt-1 flex items-center gap-2 text-xs text-[#5F5C56] dark:text-[#A9A59E] capitalize">
                      <span
                        className="w-3 h-3 border border-black/20"
                        style={{ backgroundColor: choice?.colorHex ?? p.defaultColorHex }}
                      />
                      {choice?.colorName ?? p.defaultColorName} · {choice?.garmentType ?? p.garmentType}
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleOccasionVote(p.id)}
                    aria-pressed={votedByYou}
                    aria-label={`Vote for ${p.name}'s look (${votes.length} votes)`}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs border transition-colors cursor-pointer ${
                      votedByYou
                        ? 'bg-[#A62639] text-white border-[#A62639] dark:bg-[#D94F62] dark:border-[#D94F62]'
                        : 'border-[#1A1918]/20 dark:border-[#F3F2EE]/20 text-[#5F5C56] dark:text-[#A9A59E]'
                    }`}
                  >
                    <ThumbsUp className="w-3 h-3" />
                    <span className="tabular-nums">{votes.length}</span>
                  </button>
                </div>
                <p className="mt-2.5 text-xs text-[#5F5C56] dark:text-[#A9A59E]">{p.note}</p>
              </div>
            );
          })}
        </div>

        {/* Selected Look Controls */}
        <aside className="lg:col-span-5 border border-[#1A1918]/12 dark:border-[#F3F2EE]/12 p-6 bg-[#FFFFFF] dark:bg-[#1A1A18] space-y-6">
          <div>
            <p className="text-xs uppercase tracking-[0.1em] text-[#5F5C56] dark:text-[#A9A59E]">
              Coordinating Look
            </p>
            <h2 className="mt-1 font-display text-3xl font-medium">
              {selectedParticipant.name}
            </h2>
          </div>

          <div>
            <span className="block text-xs mb-2 text-[#5F5C56] dark:text-[#A9A59E]">
              Outfit Silhouette
            </span>
            <div className="flex flex-wrap gap-2">
              {OUTFIT_TYPES.map((gt) => (
                <button
                  key={gt}
                  type="button"
                  onClick={() =>
                    updateOccasionChoice(
                      selectedParticipant.id,
                      currentChoice?.colorName ?? selectedParticipant.defaultColorName,
                      currentChoice?.colorHex ?? selectedParticipant.defaultColorHex,
                      gt
                    )
                  }
                  className={`px-3 py-1.5 text-xs capitalize border cursor-pointer ${
                    currentChoice?.garmentType === gt
                      ? 'bg-[#1A1918] text-[#F7F6F3] border-[#1A1918] dark:bg-[#F3F2EE] dark:text-[#121211]'
                      : 'border-[#1A1918]/18 dark:border-[#F3F2EE]/18 text-[#5F5C56] dark:text-[#A9A59E]'
                  }`}
                >
                  {gt}
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="block text-xs mb-2 text-[#5F5C56] dark:text-[#A9A59E]">
              Outfit Colour: <strong className="text-[#1A1918] dark:text-[#F3F2EE]">{currentChoice?.colorName}</strong>
            </span>
            <div className="grid grid-cols-4 gap-2">
              {PALETTE_SWATCHES.map((sw) => (
                <button
                  key={sw.name}
                  type="button"
                  onClick={() =>
                    updateOccasionChoice(selectedParticipant.id, sw.name, sw.hex)
                  }
                  aria-label={`Set ${selectedParticipant.name}'s colour to ${sw.name}`}
                  className={`h-9 border transition-transform cursor-pointer ${
                    currentChoice?.colorHex === sw.hex
                      ? 'border-[#A62639] scale-105 ring-1 ring-[#A62639]'
                      : 'border-black/20 dark:border-white/20'
                  }`}
                  style={{ backgroundColor: sw.hex }}
                />
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => toggleOccasionVote(selectedParticipant.id)}
            className="w-full py-3 px-5 text-sm font-medium bg-[#A62639] hover:bg-[#881D2D] dark:bg-[#D94F62] dark:hover:bg-[#E56879] text-white flex items-center justify-center gap-2 cursor-pointer"
          >
            <ThumbsUp className="w-4 h-4" />
            {hasVoted ? 'Remove your vote' : `Vote for ${selectedParticipant.name}'s look`} ({currentVotes.length})
          </button>
        </aside>
      </div>
    </main>
  );
}
