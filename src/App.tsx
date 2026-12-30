import { useEffect } from 'react';
import { RouterProvider } from 'react-router-dom';

import RecorderProvider from './features/recordings/lib/RecorderProvider';
import { router } from './router';
import AppearanceProvider from './shared/providers/AppearanceProvider';
import SidebarModeProvider from './shared/providers/SidebarModeProvider';
import ThemeProvider from './shared/providers/ThemeProvider';
import './App.css';

function isEditableTarget(target: EventTarget | null) {
	if (!(target instanceof HTMLElement)) return false;
	return target.isContentEditable || target.matches('input, textarea, select');
}

function App() {
	useEffect(() => {
		function guardBackspaceNavigation(event: KeyboardEvent) {
			if (event.key !== 'Backspace' || isEditableTarget(event.target)) return;
			event.preventDefault();
		}
		window.addEventListener('keydown', guardBackspaceNavigation);
		return () => window.removeEventListener('keydown', guardBackspaceNavigation);
	}, []);

	return (
		<ThemeProvider>
			<AppearanceProvider>
				<SidebarModeProvider>
					<RecorderProvider>
						<RouterProvider router={router} />
					</RecorderProvider>
				</SidebarModeProvider>
			</AppearanceProvider>
		</ThemeProvider>
	);
}

export default App;
