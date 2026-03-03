"use client";

import { MAX_TEXT_LENGTH } from "@/lib/state/studio-state";

interface ChatInputProps {
  value: string;
  onChange: (value: string) => void;
}

export const ChatInput = ({ value, onChange }: ChatInputProps) => {
  return (
    <div className="w-full rounded-full bg-white px-6 py-4 shadow-[0_14px_34px_rgba(15,23,42,0.12)]">
      <div className="flex items-center gap-3">
        <input
          aria-label="Animation text"
          className="min-w-0 flex-1 border-0 bg-transparent text-base text-neutral-900 placeholder:text-neutral-400 outline-none focus:outline-none md:text-lg"
          maxLength={MAX_TEXT_LENGTH}
          placeholder="Say something sharp..."
          type="text"
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
        <div className="shrink-0 text-right text-xs font-medium tabular-nums text-neutral-500">
          {value.length}/{MAX_TEXT_LENGTH}
        </div>
      </div>
    </div>
  );
};
