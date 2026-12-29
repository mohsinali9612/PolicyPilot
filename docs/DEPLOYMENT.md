# Deploying PolicyPilot

Not deployed yet, and the Docker image has not been built (no Docker on the development machine). The repository builds into one container that serves the site and the API from the same origin.

## Before you publish

- **Terms.** Pricemend's terms describe keyless and trial access as for evaluating Pricemend. Re-read https://pricemend.com/terms and decide whether your public demo fits.
- **Trial limits.** A trial key has 200 calls in total and expires (yours on 2027-01-10). After that the demo can only show limit or access errors. A search or retailer page costs 1 call; a return check costs 2; a price check costs 1 or 2; each Developer Lab execution costs up to 1, as does loading its tool list (cached for 5 minutes). If the host's proxy strips `Content-Length`, every check is refused.
- **Public access.** There is no login: anyone with the URL can spend the quota, up to the daily cap.

## Build and run

```bash
docker build -t policypilot .
```

```bash
docker run --rm -p 8000:8000 --env-file .env policypilot
```

Check that `.env` has no `DAILY_PROVIDER_CALL_LIMIT=0` line, which would remove the cap. `--env-file` passes your local key to the container at run time; it is never baked into the image. That file may set `APP_ENV=development`, which would expose the API docs, so set the variables below explicitly on a real host.

## Host settings

Any host that runs a Dockerfile works. Run **one instance**: limits are kept in memory.

| Variable | Value |
|---|---|
| `PRICEMEND_API_KEY` | your key, as a secret |
| `APP_ENV` | `production` (image default) |
| `DAILY_PROVIDER_CALL_LIMIT` | image default 40; set to what your plan can afford. 0 removes the cap |
| `RATE_LIMIT_PER_MINUTE` | default 30 per visitor address |
| `FORWARDED_ALLOW_IPS` | your host's proxy addresses, so visitors are told apart. Without it, everyone behind the proxy shares one limit. `*` also works but lets visitors spoof their address; the daily cap still holds |
| `PORT` | set by most hosts; default 8000 |

Health check path: `/health`. Serve over HTTPS (most hosts do this for you).

The daily count resets at midnight UTC and on every restart, so it limits bursts but cannot guarantee a lifetime total such as the trial's 200.

## Check after deploying

1. `/health` returns `{"status":"ok"}`.
2. Open the site, search a retailer, and reload its page.
3. Run one return check and one price check.
4. Developer Lab lists 8 tools.
5. `/docs` and `/openapi.json` show the site's "Page not found", not API documentation.
