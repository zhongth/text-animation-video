"use client";

import { MAX_TEXT_LENGTH } from "@/lib/state/studio-state";

interface ChatInputProps {
  value: string;
  onChange: (value: string) => void;
}

export const ChatInput = ({ value, onChange }: ChatInputProps) => {
  return (
    <div className="w-full rounded-[28px] border border-slate-200 bg-white p-4">
      <input
        aria-label="Animation text"
        className="w-full border-0 bg-transparent text-base text-slate-900 placeholder:text-slate-400 focus:outline-none md:text-lg"
        maxLength={MAX_TEXT_LENGTH}
        placeholder="Say something sharp..."
        type="text"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
      <div className="mt-2 text-right text-xs font-medium text-slate-500">
        {value.length}/{MAX_TEXT_LENGTH}
      </div>
    </div>
  );
};
