"use client";

import { ColorPicker } from "@/components/ui/color-picker";

interface ColorControlsProps {
  bgColor: string;
  textColor: string;
  contrastRatio: number | null;
  isLowContrast: boolean;
  onBackgroundChange: (value: string) => void;
  onTextColorChange: (value: string) => void;
}

export const ColorControls = ({
  bgColor,
  textColor,
  contrastRatio,
  isLowContrast,
  onBackgroundChange,
  onTextColorChange,
}: ColorControlsProps) => {
  return (
    <div className="w-auto">
      <ColorPicker
        backgroundColor={bgColor}
        contrastRatio={contrastRatio}
        isLowContrast={isLowContrast}
        textColor={textColor}
        onBackgroundChange={onBackgroundChange}
        onTextColorChange={onTextColorChange}
      />
    </div>
  );
};
