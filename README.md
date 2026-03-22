# AndroidAppBeginnings - LangChain React Native Chat

This project keeps the modern Expo SDK 54 starter structure and integrates a LangChain-powered chat screen in the Home tab.

The Home screen supports provider selection between Anthropic and OpenAI.

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Create env file

   ```bash
   cp .env.example .env
   ```

   Then fill in your API key(s):

   - `EXPO_PUBLIC_LLM_PROVIDER=anthropic` or `openai`
   - `EXPO_PUBLIC_ANTHROPIC_API_KEY=...`
   - `EXPO_PUBLIC_OPENAI_API_KEY=...`

3. Start the app

   ```bash
   npx expo start
   ```

In the output, you'll find options to open the app in a

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

You can start developing by editing files under `app/`. This project uses [file-based routing](https://docs.expo.dev/router/introduction).

## Architecture notes

- Keep SDK 54 and current tab + modal routing.
- LangChain chat UI is in `app/(tabs)/index.tsx`.
- Provider/model factory is in `lib/chat-model.ts`.
- React Native polyfills required by LangChain are in `polyfills.ts` and are loaded from `app/_layout.tsx`.

## Run lint

```bash
npm run lint
```
