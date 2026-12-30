import clsx from 'clsx';
import { useState } from 'react';

import FileRecordingDialog, { type Take } from '@/features/home/components/FileRecordingDialog';
import { usePendingTake } from '@/features/home/lib/pendingTake';
import { useRecorder, useRecorderControlsShown } from '@/features/recordings/lib/RecorderProvider';
import { useLastValue } from '@/shared/lib/dialogState';
import { formatDuration } from '@/shared/lib/formatDuration';

const roundControl = clsx(
	'grid size-8 shrink-0 place-items-center rounded-full',
	'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink',
	'disabled:opacity-50'
);

export default function RecordingSnackbar() {
	const recorder = useRecorder();
	const controlsShown = useRecorderControlsShown();
	const [, setTake] = usePendingTake();
	const [filing, setFiling] = useState<Take | null>(null);
	const filingTake = useLastValue(filing);
	const live = recorder.status !== 'idle';
	const paused = recorder.status === 'paused';

	async function stop() {
		const stopped = await recorder.stop();
		if (!stopped) return;
		setTake(stopped);
		setFiling(stopped);
	}

	return (
		<>
			{live && !controlsShown && (
				<section
					aria-label="Recording in progress"
					className={clsx(
						'fixed bottom-4 left-1/2 z-50 -translate-x-1/2',
						'flex items-center gap-3 rounded-full border border-ink/15 bg-surface py-2 pr-2 pl-4 shadow-lg'
					)}
				>
					<span
						aria-hidden="true"
						className={clsx(
							'size-2.5 shrink-0 rounded-full bg-danger',
							!paused && 'animate-pulse motion-reduce:animate-none'
						)}
					/>
					<span className={clsx('text-sm font-semibold tabular-nums')} aria-live="off">
						{formatDuration(recorder.durationMs)}
					</span>
					<button
						type="button"
						onClick={paused ? recorder.resume : recorder.pause}
						disabled={recorder.status === 'starting'}
						aria-label={paused ? 'Resume recording' : 'Pause recording'}
						className={clsx(roundControl, 'border border-ink/20', 'hover:bg-ink/5')}
					>
						{paused ? (
							<svg
								width="12"
								height="12"
								viewBox="0 0 16 16"
								fill="currentColor"
								aria-hidden="true"
							>
								<path d="M5 3.5v9l7-4.5-7-4.5Z" />
							</svg>
						) : (
							<svg
								width="12"
								height="12"
								viewBox="0 0 16 16"
								fill="currentColor"
								aria-hidden="true"
							>
								<rect x="4" y="3" width="3" height="10" rx="1" />
								<rect x="9" y="3" width="3" height="10" rx="1" />
							</svg>
						)}
					</button>
					<button
						type="button"
						onClick={() => void stop()}
						disabled={recorder.status === 'starting'}
						aria-label="Stop and save"
						className={clsx(roundControl, 'bg-action text-on-action', 'hover:bg-action/85')}
					>
						<svg width="10" height="10" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true">
							<rect x="1" y="1" width="10" height="10" rx="2" />
						</svg>
					</button>
				</section>
			)}
			<FileRecordingDialog
				open={filing !== null}
				take={filingTake}
				initialDestination="recordings"
				onFiled={() => setTake(null)}
				onClose={() => setFiling(null)}
			/>
		</>
	);
}
