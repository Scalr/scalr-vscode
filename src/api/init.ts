import { client } from './client.gen';
import { createQuerySerializer } from './client/utils.gen';
import { showErrorMessage } from './error';
import * as vscode from 'vscode';

/**
 * Registers the global API error handler. Must be called once: interceptors accumulate on the shared client.
 * @param onUnauthorized called with the Authorization header of the request rejected with 401
 */
export const registerErrorHandler = (onUnauthorized: (authorization: string | null) => Promise<void>) => {
    client.interceptors.error.use(async (error, response, request) => {
        showErrorMessage(error, undefined, response);
        if (response?.status === 401) {
            await onUnauthorized(request.headers.get('Authorization'));
        }
        return error;
    });
};

export const initClient = (accountName: string, token: string) => {
    const appVersion = vscode.extensions.getExtension('Scalr.scalr')?.packageJSON.version;

    return client.setConfig({
        baseUrl: `https://${accountName}.scalr.io/api/iacp/v3`,
        headers: {
            Authorization: `Bearer ${token}`,
            'Content-type': 'application/vnd.api+json',
            'User-Agent': `scalr-vscode/${appVersion}`,
        },
        // Serialize arrays as comma-separated values (e.g. include=plan,apply)
        querySerializer: createQuerySerializer({
            array: { style: 'form', explode: false },
        }),
        throwOnError: false,
    });
};
