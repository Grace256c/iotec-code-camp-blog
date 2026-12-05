import {TokenCache} from "./tokenCache"
import { env } from "../_generated/server"


const cache = new TokenCache()

export interface TokenResponse {
    access_token: string;
    expires_in: number;
    token_type: string;
}

const fetchToken = async (): Promise<TokenResponse> => {
    const issuer = env.IOTEC_AUTH_ISSUER
    const clientId = env.IOTEC_AUTH_CLIENT_ID
    const clientSecret = env.IOTEC_AUTH_CLIENT_SECRET
    if (!issuer || !clientId || !clientSecret) {
        throw new Error("iotecPay credentials are not configured")
    }
    const authUrl = new URL(issuer);
    if (authUrl.protocol !== "https:" || authUrl.username || authUrl.password) {
        throw new Error("Payment authentication must use HTTPS.");
    }
    const params = new URLSearchParams();
    params.append('client_id', clientId);
    params.append('client_secret', clientSecret);
    params.append('grant_type', 'client_credentials');

    const tokenUrl = `${issuer.replace(/\/$/, "")}/protocol/openid-connect/token`
    const response = await fetch(tokenUrl, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: params,
        signal: AbortSignal.timeout(15_000),
    })

    if (!response.ok) {
        throw new Error('Payment authentication is unavailable.');
    }

    const data: unknown = await response.json();
    if (!data || typeof data !== "object" || !("access_token" in data) ||
        typeof data.access_token !== "string" || !data.access_token.trim() ||
        !("expires_in" in data) || typeof data.expires_in !== "number" ||
        !Number.isFinite(data.expires_in) || data.expires_in <= 0 ||
        !("token_type" in data) || typeof data.token_type !== "string" ||
        data.token_type.toLowerCase() !== "bearer") {
        throw new Error("Invalid payment authentication response.");
    }
    return { access_token: data.access_token, expires_in: data.expires_in, token_type: data.token_type };
}

export const getToken = async (): Promise<string> => {
    const cachedToken = cache.get('iotec-token')

    if (cachedToken) {
        return cachedToken
    }

    const newToken = await fetchToken()
    cache.set('iotec-token', newToken.access_token, Math.max(0, newToken.expires_in - 60) * 1000)
    return newToken.access_token
}
