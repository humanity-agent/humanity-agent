// humanityagent.org, humanity-agent.com and the www hosts all redirect to humanity-agent.org, keeping path and query.
const TARGET = "https://humanity-agent.org";

export default {
  fetch(request) {
    const url = new URL(request.url);
    return Response.redirect(TARGET + url.pathname + url.search, 301);
  },
};
