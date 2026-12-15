import { Svg } from '@morphemecms/cms/src/icon';

export default function BottomSheetResizeIcon({ size = 22 }: { size?: number; className?: string }) {
  return (
    <>
      <Svg name="keyboard_arrow_up" size={size} className="mo-sheet__resize-up" />
      <Svg name="keyboard_arrow_down" size={size} className="mo-sheet__resize-down" />
    </>
  );
}
