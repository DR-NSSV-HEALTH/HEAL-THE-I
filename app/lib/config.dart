/// Next.js backend on Vercel (web/). Override per environment with
/// `--dart-define=API_BASE_URL=https://...`.
const String apiBaseUrl = String.fromEnvironment(
  'API_BASE_URL',
  defaultValue: 'https://heal-the-i-web.vercel.app',
);
