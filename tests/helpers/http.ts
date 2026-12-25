import type { ApiResponse } from '@japa/api-client';

export function assertRedirectedTo(response: ApiResponse, path: string) {
	response.assertStatus(302);
	response.assertHeader('location', path);
}
