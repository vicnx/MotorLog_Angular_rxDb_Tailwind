export interface DriveCopy {
	id: string;
	name: string;
	modifiedTime: string;
}

export interface DrivePage {
	files: DriveCopy[];
	nextPageToken?: string;
	incompleteSearch?: boolean;
}

export interface GoogleToken {
	access_token?: string;
	expires_in: number;
	scope: string;
}

export interface GoogleOAuth {
	initTokenClient(config: {
		client_id: string;
		scope: string;
		callback: (token: GoogleToken) => void;
		error_callback: () => void;
	}): { requestAccessToken(options: { prompt: string; hint?: string }): void };
	revoke(token: string, callback: () => void): void;
}
