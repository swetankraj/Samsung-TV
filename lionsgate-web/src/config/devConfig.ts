// Development platform configuration stubs to satisfy TypeScript during build.
// Implementations can be filled in as needed.

export type PlatformConfig = {
	name: string;
	remotePath: string;
	apiClientType: string;
};

export const CURRENT_PLATFORM: 'tizen' | 'webos' | 'web' = 'web';

export const getCurrentPlatformConfig = (): PlatformConfig => ({
	name: 'Web',
	remotePath: 'remote/web',
	apiClientType: 'web',
});

export const logPlatform = (): void => {
	const cfg = getCurrentPlatformConfig();
	console.log(`[Platform] ${cfg.name} (${CURRENT_PLATFORM})`);
};

export default {
	CURRENT_PLATFORM,
	getCurrentPlatformConfig,
	logPlatform,
};
