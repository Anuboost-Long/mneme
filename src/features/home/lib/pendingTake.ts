import { atom, useAtom } from 'jotai';

import type { Take } from '@/features/home/components/FileRecordingDialog';

const pendingTakeAtom = atom<Take | null>(null);

export function usePendingTake() {
	return useAtom(pendingTakeAtom);
}
