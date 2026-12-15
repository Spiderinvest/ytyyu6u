// worker.js — the site is a static folder; the Worker only hands it out.
export default {
  async fetch(request, env) {
    return env.ASSETS.fetch(request);
  },
};
