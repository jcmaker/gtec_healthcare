// app.config.js — Expo dynamic config.
// Secrets are loaded from the .env file (never committed to git).
// See .env.example for required variables.
const base = require('./app.json');

module.exports = {
  ...base,
  expo: {
    ...base.expo,
    extra: {
      supabaseUrl: process.env.SUPABASE_URL ?? '',
      supabaseAnonKey: process.env.SUPABASE_ANON_KEY ?? '',
      googleWebClientId: process.env.GOOGLE_WEB_CLIENT_ID ?? '',
      googleAndroidClientId: process.env.GOOGLE_ANDROID_CLIENT_ID ?? '',
      googleIosClientId: process.env.GOOGLE_IOS_CLIENT_ID ?? '',
      kakaoRestApiKey: process.env.KAKAO_REST_API_KEY ?? '',
      naverClientId: process.env.NAVER_CLIENT_ID ?? '',
    },
  },
};
