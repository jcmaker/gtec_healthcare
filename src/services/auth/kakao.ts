import { useEffect } from 'react';
import * as AuthSession from 'expo-auth-session';
import * as WebBrowser from 'expo-web-browser';
import Constants from 'expo-constants';
import { supabase } from '../../lib/supabase';

WebBrowser.maybeCompleteAuthSession();

const extra = Constants.expoConfig?.extra ?? {};

const discovery: AuthSession.DiscoveryDocument = {
  authorizationEndpoint: 'https://kauth.kakao.com/oauth/authorize',
  tokenEndpoint: 'https://kauth.kakao.com/oauth/token',
};

export function useKakaoAuth() {
  const redirectUri = AuthSession.makeRedirectUri({ scheme: 'siheung-health' });

  const [request, response, promptAsync] = AuthSession.useAuthRequest(
    {
      clientId: extra.kakaoRestApiKey ?? '',
      redirectUri,
      responseType: AuthSession.ResponseType.Code,
      scopes: ['profile_nickname', 'account_email'],
    },
    discovery,
  );

  useEffect(() => {
    if (response?.type === 'success' && response.params.code) {
      exchangeCodeForSession(response.params.code, redirectUri);
    }
  }, [response]);

  return { request, promptAsync };
}

async function exchangeCodeForSession(code: string, redirectUri: string) {
  // Exchange authorization code for Kakao access token
  const tokenRes = await fetch('https://kauth.kakao.com/oauth/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'authorization_code',
      client_id: Constants.expoConfig?.extra?.kakaoRestApiKey ?? '',
      redirect_uri: redirectUri,
      code,
    }).toString(),
  });
  const tokenData = await tokenRes.json();

  if (!tokenData.access_token) return;

  // Send access_token to Supabase Edge Function for verification + session
  const supabaseUrl = Constants.expoConfig?.extra?.supabaseUrl ?? '';
  const supabaseAnonKey = Constants.expoConfig?.extra?.supabaseAnonKey ?? '';

  const edgeRes = await fetch(`${supabaseUrl}/functions/v1/social-auth`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${supabaseAnonKey}`,
    },
    body: JSON.stringify({
      provider: 'kakao',
      access_token: tokenData.access_token,
    }),
  });
  const session = await edgeRes.json();

  if (session.access_token && session.refresh_token) {
    await supabase.auth.setSession({
      access_token: session.access_token,
      refresh_token: session.refresh_token,
    });
  }
}
