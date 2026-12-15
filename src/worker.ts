// Worker entrypoint (wrangler.jsonc "main"). EmDashWorker is the default
// export so the Cron Trigger's scheduled handler (due scheduled publishes,
// cache purges, maintenance) runs through the same entrypoint as fetch.
// Room/plugin-bridge exports are harmless without co-editing or sandboxed
// plugins, and keep the documented shape stable:
// https://docs.emdashcms.com/deployment/cloudflare/
export {
  EmDashWorker as default,
  EmDashRoom,
  EmDashRoomSite,
  PluginBridge,
} from '@emdash-cms/cloudflare/worker';
