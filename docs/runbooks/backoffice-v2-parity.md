# Backoffice v2 parity

The Laravel browser routes in this report start at `/v2`. The versioned Core routes start at `/api/core/v1`. The source of the route and form IDs is the Balda production inventory in `internal/apps/backoffice/testdata`. The 66 form IDs have 72 production route registrations. Shared forms and protocol variants can have multiple registrations.

The table records the Laravel entry point and Core operation for each form. Prism story `meta-e52` records the fixture, role, and tested outcomes for each area. Native Go tests cover the source use cases and the legacy forms. Compare desktop and mobile states against the [Balda Backoffice screens](https://stitch.withgoogle.com/projects/4792710364374043045).

The isolated browser runs used the real Laravel process and Core adapters with temporary data. They covered schedule CRUD and run history, access and account, passkeys, providers, aliases, hooks, MCP diagnostics and OAuth, webhooks, skills, plugin marketplaces and lifecycle, fact memory, chat archive, and audit. The review also checked AdminLTE navigation, keyboard focus, mobile table bounds, and logo hover. The final form-route checks compared methods and parameter shapes against Laravel registrations and the generated OpenAPI operations.

## Browser pages and read models

| Laravel pages | Core operation |
| --- | --- |
| `/`, `/overview`, `/agent` | Viewer, overview integration metadata, agent configuration |
| `/login`, `/auth/session/refresh`, `/account/password`, `/account` | Login, session restoration, forced password replacement, account, passkey and session inventory |
| `/access`, `/access/new`, `/access/users/{user_id}`, `/access/users/{user_id}/invitations/{channel}` | Access inventory, user and channel detail |
| `/schedules`, `/schedules/{id}` | Schedule inventory, definition, run history and run detail |
| `/providers`, `/providers/{id}`, `/aliases`, `/aliases/{name}`, `/hooks`, `/hooks/{name}` | Provider inventory and options, alias mappings, hook definitions |
| `/mcp`, `/mcp/new`, `/mcp/connections/{id}`, `/mcp/connections/{id}/oauth/browser`, `/mcp/connections/{id}/oauth/device` | MCP inventory, definition and authorization data |
| `/mcp/oauth/device/{attempt}`, `/mcp/oauth/return` | Device status and browser handoff. The registered issuer callback stays on Core at `/backoffice/mcp/oauth/callback`. |
| `/webhooks`, `/webhooks/{name}` | Routes, request history and selected request. Core still receives incoming webhook requests. |
| `/plugins`, `/plugins/install`, `/plugins/installed/{name}`, `/plugins/installed/{name}/upgrade` | Installed inventory, pinned candidate review, contribution and revisions |
| `/plugins/marketplaces`, `/plugins/marketplaces/new`, `/plugins/marketplaces/definitions/{name}` | Marketplace definitions and accepted discovery |
| `/skills`, `/skills/install`, `/skills/managed/{id}`, `/skills/contributions/{id}` | Current inventory, review, and contributions |
| `/memory`, `/memory/new`, `/memory/{id}`, `/chat-sessions`, `/chat-sessions/{id}`, `/audit` | Fact inventory and editor, bounded transcript and audit |
| `/theme/`, `/build/`, process endpoint `/up` outside the browser prefix | Laravel static assets and process health |

## Production forms

| Form ID | Legacy method and path | Laravel method and path | Core method and path | Verified in Prism |
| --- | --- | --- | --- | --- |
| `login-password` | `POST /login` | `POST /v2/login` | `POST /auth/login` | meta-e52.4 |
| `webauthn-finish` | `POST /auth/webauthn/finish` | `POST /v2/login/verify` | `POST /auth/verify` | meta-e52.4 |
| `account-passkey-enable` | `POST /account/2fa/enable/start` | `POST /v2/account/passkey/start` | `POST /account/passkey/registration` | meta-e52.4 |
| `webauthn-finish` | `POST /account/2fa/enable/finish` | `POST /v2/account/passkey/finish` | `POST /account/passkey/registration/finish` | meta-e52.4 |
| `account-passkey-replace` | `POST /account/2fa/replace/start` | `POST /v2/account/passkey/start` | `POST /account/passkey/registration` | meta-e52.4 |
| `webauthn-finish` | `POST /account/2fa/replace/finish` | `POST /v2/account/passkey/finish` | `POST /account/passkey/registration/finish` | meta-e52.4 |
| `account-passkey-disable` | `POST /account/2fa/disable` | `POST /v2/account/passkey/disable` | `DELETE /account/passkey` | meta-e52.4 |
| `session-refresh` | `POST /auth/session/refresh` | `POST /v2/auth/session/refresh` | `POST /auth/refresh` | meta-e52.4 |
| `shell-logout,forced-password-logout` | `POST /logout` | `POST /v2/logout` | `POST /auth/logout` | meta-e52.4 |
| `account-password,forced-password-replace` | `POST /account/password` | `POST /v2/account/password` | `PUT /account/password` | meta-e52.4 |
| `session-revoke` | `POST /account/sessions/{session_id}/revoke` | `POST /v2/account/sessions/{session_id}/revoke` | `DELETE /account/sessions/{session_id}` | meta-e52.4 |
| `mcp-editor` | `POST /mcp/connections` | `POST /v2/mcp/connections` | `POST /mcp/connections` | meta-e52.9 |
| `mcp-editor` | `POST /mcp/connections/{connection_id}` | `POST /v2/mcp/connections/{connection_id}` | `PUT /mcp/connections/{id}` | meta-e52.9 |
| `mcp-selection` | `POST /mcp/connections/{connection_id}/selection` | `POST /v2/mcp/connections/{connection_id}/selection` | `PUT /mcp/connections/{id}/selection` | meta-e52.9 |
| `mcp-delete` | `POST /mcp/connections/{connection_id}/delete` | `POST /v2/mcp/connections/{connection_id}/delete` | `DELETE /mcp/connections/{id}` | meta-e52.9 |
| `mcp-diagnostic` | `POST /mcp/connections/{connection_id}/diagnostic` | `POST /v2/mcp/connections/{connection_id}/diagnostic` | `POST /mcp/connections/{id}/diagnostic` | meta-e52.9 |
| `mcp-editor` | `POST /mcp/connections/oauth/browser` | `POST /v2/mcp/oauth/attempts` | `POST /mcp/oauth/attempts` | meta-e52.10 |
| `mcp-editor` | `POST /mcp/connections/oauth/device` | `POST /v2/mcp/oauth/attempts` | `POST /mcp/oauth/attempts` | meta-e52.10 |
| `mcp-oauth-start` | `POST /mcp/connections/{connection_id}/oauth/browser` | `POST /v2/mcp/oauth/attempts` | `POST /mcp/oauth/attempts` | meta-e52.10 |
| `mcp-oauth-start` | `POST /mcp/connections/{connection_id}/oauth/device` | `POST /v2/mcp/oauth/attempts` | `POST /mcp/oauth/attempts` | meta-e52.10 |
| `mcp-oauth-attempt-cancel,mcp-device-cancel` | `POST /mcp/oauth/attempts/{attempt_id}/cancel` | `POST /v2/mcp/oauth/attempts/{attempt_id}/cancel` | `DELETE /mcp/oauth/attempts/{id}` | meta-e52.10 |
| `mcp-oauth-disconnect` | `POST /mcp/connections/{connection_id}/oauth/disconnect` | `POST /v2/mcp/connections/{connection_id}/oauth/disconnect` | `POST /mcp/connections/{id}/oauth/disconnect` | meta-e52.10 |
| `mcp-oauth-retry` | `POST /mcp/connections/{connection_id}/oauth/retry` | `POST /v2/mcp/connections/{connection_id}/oauth/retry` | `POST /mcp/connections/{id}/oauth/retry` | meta-e52.10 |
| `provider-type-select` | `GET /providers` | `GET /v2/providers?new=1` | `GET /providers` | meta-e52.6 |
| `provider-editor` | `POST /providers` | `POST /v2/providers` | `POST /providers` | meta-e52.6 |
| `provider-editor` | `POST /providers/{provider_id}` | `POST /v2/providers/{provider_id}` | `PUT /providers/{id}` | meta-e52.6 |
| `provider-selection` | `POST /providers/{provider_id}/selection` | `POST /v2/providers/{provider_id}/selection` | `PUT /providers/{id}/selection` | meta-e52.6 |
| `provider-delete` | `POST /providers/{provider_id}/delete` | `POST /v2/providers/{provider_id}/delete` | `DELETE /providers/{id}` | meta-e52.6 |
| `schedule-editor` | `POST /schedules` | `POST /v2/schedules` | `POST /schedules` | meta-e52.1 |
| `schedule-editor` | `POST /schedules/{schedule_id}` | `PUT /v2/schedules/{id}` | `PUT /schedules/{id}` | meta-e52.1 |
| `schedule-selection` | `POST /schedules/{schedule_id}/selection` | `POST /v2/schedules/{schedule_id}/selection` | `PUT /schedules/{id}/selection` | meta-e52.1 |
| `schedule-delete` | `POST /schedules/{schedule_id}/delete` | `DELETE /v2/schedules/{id}` | `DELETE /schedules/{id}` | meta-e52.1 |
| `schedule-run-now` | `POST /schedules/{schedule_id}/runs` | `POST /v2/schedules/{schedule_id}/runs` | `POST /schedules/{id}/runs` | meta-e52.2 |
| `webhook-editor` | `POST /webhooks` | `POST /v2/webhooks` | `POST /webhooks` | meta-e52.11 |
| `webhook-editor` | `POST /webhooks/{webhook_name}` | `POST /v2/webhooks/{webhook_name}` | `PUT /webhooks/{name}` | meta-e52.11 |
| `webhook-selection` | `POST /webhooks/{webhook_name}/selection` | `POST /v2/webhooks/{webhook_name}/selection` | `PUT /webhooks/{name}/selection` | meta-e52.11 |
| `webhook-delete` | `POST /webhooks/{webhook_name}/delete` | `POST /v2/webhooks/{webhook_name}/delete` | `DELETE /webhooks/{name}` | meta-e52.11 |
| `webhook-rotate-secret` | `POST /webhooks/{webhook_name}/rotate` | `POST /v2/webhooks/{webhook_name}/rotate` | `POST /webhooks/{name}/rotate` | meta-e52.11 |
| `webhook-test` | `POST /webhooks/{webhook_name}/test` | `POST /v2/webhooks/{webhook_name}/test` | `POST /webhooks/{name}/test` | meta-e52.11 |
| `alias-editor` | `POST /aliases` | `POST /v2/aliases` | `POST /aliases` | meta-e52.7 |
| `alias-editor` | `POST /aliases/{alias_name}` | `POST /v2/aliases/{alias_name}` | `PUT /aliases/{name}` | meta-e52.7 |
| `alias-delete` | `POST /aliases/{alias_name}/delete` | `POST /v2/aliases/{alias_name}/delete` | `DELETE /aliases/{name}` | meta-e52.7 |
| `hook-editor` | `POST /hooks` | `POST /v2/hooks` | `POST /hooks` | meta-e52.8 |
| `hook-editor` | `POST /hooks/{hook_name}` | `POST /v2/hooks/{hook_name}` | `PUT /hooks/{name}` | meta-e52.8 |
| `hook-delete` | `POST /hooks/{hook_name}/delete` | `POST /v2/hooks/{hook_name}/delete` | `DELETE /hooks/{name}` | meta-e52.8 |
| `memory-editor` | `POST /memory` | `POST /v2/memory` | `POST /memory/facts` | meta-e52.15 |
| `memory-editor` | `POST /memory/{fact_id}` | `POST /v2/memory/{fact_id}` | `PUT /memory/facts/{id}` | meta-e52.15 |
| `memory-delete` | `POST /memory/{fact_id}/delete` | `POST /v2/memory/{fact_id}/delete` | `DELETE /memory/facts/{id}` | meta-e52.15 |
| `plugin-review-accept` | `POST /plugins/install` | `POST /v2/plugins/install` | `POST /plugins/actions` | meta-e52.14 |
| `plugin-review-accept,plugin-selection,plugin-rollback,plugin-remove` | `POST /plugins/installed/{plugin_name}/{plugin_operation}` | `POST /v2/plugins/installed/{plugin_name}/{plugin_operation}` | `POST /plugins/actions` | meta-e52.14 |
| `plugin-marketplace-create` | `POST /plugins/marketplaces` | `POST /v2/plugins/marketplaces` | `POST /plugins/marketplaces` | meta-e52.13 |
| `plugin-marketplace-refresh` | `POST /plugins/marketplaces/definitions/{marketplace_name}/refresh` | `POST /v2/plugins/marketplaces/definitions/{marketplace_name}/refresh` | `POST /plugins/marketplaces/{name}/refresh` | meta-e52.13 |
| `plugin-marketplace-remove` | `POST /plugins/marketplaces/definitions/{marketplace_name}/remove` | `POST /v2/plugins/marketplaces/definitions/{marketplace_name}/remove` | `DELETE /plugins/marketplaces/{name}` | meta-e52.13 |
| `skill-review-install` | `POST /skills/review` | `POST /v2/skills/review` | `POST /skills/review` | meta-e52.12 |
| `skill-review-update` | `POST /skills/managed/{skill_id}/review-update` | `POST /v2/skills/review` | `POST /skills/review` | meta-e52.12 |
| `skill-accept` | `POST /skills/accept` | `POST /v2/skills/accept` | `POST /skills/accept` | meta-e52.12 |
| `skill-disable,skill-enable,skill-remove` | `POST /skills/managed/{skill_id}/{skill_operation}` | `POST /v2/skills/managed/{id}/selection` | `POST /skills/managed/{id}/selection` | meta-e52.12 |
| `skill-refresh` | `POST /skills/refresh` | `POST /v2/skills/refresh` | `POST /skills/refresh` | meta-e52.12 |
| `skill-retry-publication` | `POST /skills/retry-publication` | `POST /v2/skills/retry-publication` | `POST /skills/retry-publication` | meta-e52.12 |
| `access-create` | `POST /access/users` | `POST /v2/access/users` | `POST /access/users` | meta-e52.5 |
| `access-user-update` | `POST /access/users/{user_id}` | `POST /v2/access/users/{user_id}` | `PUT /access/users/{user_id}` | meta-e52.5 |
| `binding-invitation-issue` | `POST /access/users/{user_id}/invitations/{configured_channel}` | `POST /v2/access/users/{user_id}/invitations/{configured_channel}` | `POST /access/users/{user_id}/invitations/{channel}` | meta-e52.5 |
| `binding-invitation-cancel` | `POST /access/users/{user_id}/invitations/{configured_channel}/cancel` | `POST /v2/access/users/{user_id}/invitations/{channel}/{invitation_id}/cancel` | `DELETE /access/users/{user_id}/invitations/{channel}/{invitation_id}` | meta-e52.5 |
| `binding-identity-refresh` | `POST /access/users/{user_id}/invitations/{configured_channel}/identity` | `POST /v2/access/users/{user_id}/channels/{channel}/refresh` | `POST /access/binding-channels/{channel}/refresh` | meta-e52.5 |
| `access-binding-delete` | `POST /access/users/{user_id}/bindings/{binding_id}/delete` | `POST /v2/access/users/{user_id}/bindings/{binding_id}/remove` | `DELETE /access/users/{user_id}/bindings/{binding_id}` | meta-e52.5 |
| `access-credential-reset` | `POST /access/users/{user_id}/credential` | `POST /v2/access/users/{user_id}/credential` | `PUT /access/users/{user_id}/credential` | meta-e52.5 |
| `session-revoke` | `POST /access/users/{user_id}/sessions/{session_id}/revoke` | `POST /v2/access/users/{user_id}/sessions/{session_id}/revoke` | `DELETE /access/users/{user_id}/sessions/{session_id}` | meta-e52.5 |
| `access-filter` | `GET /access` | `GET /v2/access` | `GET /access/users` | meta-e52.5 |
| `audit-filter` | `GET /audit` | `GET /v2/audit` | `GET /audit` | meta-e52.17 |
| `chat-archive-filter` | `GET /chat-sessions` | `GET /v2/chat-sessions` | `GET /chat-sessions` | meta-e52.16 |
| `memory-filter` | `GET /memory` | `GET /v2/memory` | `GET /memory/facts` | meta-e52.15 |
| `plugin-install-filter` | `GET /plugins/install` | `GET /v2/plugins/install` | `GET /plugins/marketplaces, GET /plugins/marketplaces/{name}, GET /plugins/installed/{name}/review` | meta-e52.14 |
