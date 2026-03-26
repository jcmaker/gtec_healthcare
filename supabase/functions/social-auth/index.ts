// Supabase Edge Function: social-auth
// Handles Kakao and Naver OAuth verification + session creation
//
// Deploy: supabase functions deploy social-auth
// Env vars needed: NAVER_CLIENT_ID, NAVER_CLIENT_SECRET

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const naverClientId = Deno.env.get('NAVER_CLIENT_ID') ?? '';
const naverClientSecret = Deno.env.get('NAVER_CLIENT_SECRET') ?? '';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface KakaoProfile {
  id: number;
  kakao_account?: {
    email?: string;
    profile?: { nickname?: string };
  };
}

interface NaverProfile {
  response: {
    id: string;
    email?: string;
    name?: string;
  };
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { provider, access_token, code } = await req.json();
    const supabase = createClient(supabaseUrl, supabaseServiceKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    let email: string | undefined;
    let name: string | undefined;
    let providerId: string;

    if (provider === 'kakao') {
      // Verify Kakao access_token
      const res = await fetch('https://kapi.kakao.com/v2/user/me', {
        headers: { Authorization: `Bearer ${access_token}` },
      });
      if (!res.ok) {
        return new Response(JSON.stringify({ error: 'Invalid Kakao token' }), {
          status: 401,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      const profile: KakaoProfile = await res.json();
      email = profile.kakao_account?.email;
      name = profile.kakao_account?.profile?.nickname;
      providerId = `kakao_${profile.id}`;
    } else if (provider === 'naver') {
      // Exchange authorization code for Naver access token (server-side)
      const tokenParams = new URLSearchParams({
        grant_type: 'authorization_code',
        client_id: naverClientId,
        client_secret: naverClientSecret,
        code: code,
      });
      const tokenRes = await fetch(
        `https://nid.naver.com/oauth2.0/token?${tokenParams.toString()}`,
      );
      const tokenData = await tokenRes.json();

      if (!tokenData.access_token) {
        return new Response(JSON.stringify({ error: 'Naver token exchange failed' }), {
          status: 401,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      // Fetch Naver profile
      const profileRes = await fetch('https://openapi.naver.com/v1/nid/me', {
        headers: { Authorization: `Bearer ${tokenData.access_token}` },
      });
      const profileData: NaverProfile = await profileRes.json();
      email = profileData.response.email;
      name = profileData.response.name;
      providerId = `naver_${profileData.response.id}`;
    } else {
      return new Response(JSON.stringify({ error: 'Unsupported provider' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (!email) {
      return new Response(JSON.stringify({ error: 'Email not provided by provider' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Check if user already exists
    const { data: existingUsers } = await supabase.auth.admin.listUsers();
    const existingUser = existingUsers?.users?.find((u: any) => u.email === email);

    let userId: string;

    if (existingUser) {
      userId = existingUser.id;
    } else {
      // Create new user
      const { data: newUser, error: createError } = await supabase.auth.admin.createUser({
        email,
        email_confirm: true,
        user_metadata: {
          name: name ?? '',
          auth_provider: provider,
          provider_id: providerId,
        },
      });
      if (createError || !newUser.user) {
        return new Response(JSON.stringify({ error: 'Failed to create user' }), {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      userId = newUser.user.id;
    }

    // Generate session tokens
    const { data: sessionData, error: sessionError } =
      await supabase.auth.admin.generateLink({
        type: 'magiclink',
        email,
      });

    // Use admin API to create a session directly
    // We'll use signInWithPassword alternative: generate a custom token
    // Since admin can't directly create sessions, we use a workaround:
    // Update user with a known password, then sign in
    const tempPassword = crypto.randomUUID();
    await supabase.auth.admin.updateUser(userId, { password: tempPassword });

    const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password: tempPassword,
    });

    if (signInError || !signInData.session) {
      return new Response(JSON.stringify({ error: 'Failed to create session' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    return new Response(
      JSON.stringify({
        access_token: signInData.session.access_token,
        refresh_token: signInData.session.refresh_token,
        user: {
          id: userId,
          email,
          name: name ?? '',
          auth_provider: provider,
        },
      }),
      {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      },
    );
  } catch (err) {
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
