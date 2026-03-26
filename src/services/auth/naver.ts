import { useEffect } from 'react';
import * as AuthSession from 'expo-auth-session';
import * as WebBrowser from 'expo-web-browser';
import Constants from 'expo-constants';
import { supabase } from '../../lib/supabase';

WebBrowser.maybeCompleteAuthSession();

const extra = Constants.expoConfig?.extra ?? {};

const discovery: AuthSession.DiscoveryDocument = {
  authorizationEndpoint: 'https://nid.naver.com/oauth2.0/authorize',
  tokenEndpoint: 'https://nid.naver.com/oauth2.0/token',
};

export function useNaverAuth() {
  const redirectUri = AuthSession.makeRedirectUri({ scheme: 'siheung-health' });

  const [request, response, promptAsync] = AuthSession.useAuthRequest(
    {
      clientId: extra.naverClientId ?? '',
      redirectUri,
      responseType: AuthSession.ResponseType.Code,
      scopes: [],
    },
    discovery,
  );

  useEffect(() => {
    if (response?.type === 'success' && response.params.code) {
      sendCodeToEdgeFunction(response.params.code);
    }
  }, [response]);

  return { request, promptAsync };
}

async function sendCodeToEdgeFunction(code: string) {
  // Naver requires client_secret for token exchange, so we send the code
  // to the Edge Function which handles token exchange server-side
  const supabaseUrl = Constants.expoConfig?.extra?.supabaseUrl ?? '';
  const supabaseAnonKey = Constants.expoConfig?.extra?.supabaseAnonKey ?? '';

  const edgeRes = await fetch(`${supabaseUrl}/functions/v1/social-auth`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${supabaseAnonKey}`,
    },
    body: JSON.stringify({
      provider: 'naver',
      code,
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
