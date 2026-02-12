# Praxis Deployment Guide

Follow these steps to deploy Praxis to Vercel.

## 1-Click Command
Run the following in your terminal to deploy securely:

```bash
vercel deploy --prod
```

## Environment Variables
Ensure the following keys are set in your Vercel project settings:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `OPENAI_API_KEY`
- `NEXT_PUBLIC_APP_URL`

## PWA Verification
Once deployed, visit your URL and check the "Add to Home Screen" or "Install" prompt. Verify the service worker is active in the Application tab of Chrome DevTools.
