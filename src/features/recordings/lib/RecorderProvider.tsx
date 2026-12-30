import {
	createContext,
	useContext,
	useEffect,
	useState,
	type Dispatch,
	type ReactNode,
	type SetStateAction
} from 'react';

import { useAudioRecorder } from '@/features/courses/lib/useAudioRecorder';

type RecorderContext = {
	recorder: ReturnType<typeof useAudioRecorder>;
	controlsShown: boolean;
	setControlsShown: Dispatch<SetStateAction<number>>;
};

const RecorderContext = createContext<RecorderContext | null>(null);

export default function RecorderProvider({ children }: Readonly<{ children: ReactNode }>) {
	const recorder = useAudioRecorder();
	const [controls, setControls] = useState(0);
	return (
		<RecorderContext.Provider
			value={{ recorder, controlsShown: controls > 0, setControlsShown: setControls }}
		>
			{children}
		</RecorderContext.Provider>
	);
}

function useRecorderContext() {
	const context = useContext(RecorderContext);
	if (!context) throw new Error('useRecorder requires RecorderProvider.');
	return context;
}

export function useRecorder() {
	return useRecorderContext().recorder;
}

export function useRecorderControls() {
	const { recorder, setControlsShown } = useRecorderContext();
	useEffect(() => {
		setControlsShown((count) => count + 1);
		return () => setControlsShown((count) => count - 1);
	}, [setControlsShown]);
	return recorder;
}

export function useRecorderControlsShown() {
	return useRecorderContext().controlsShown;
}
