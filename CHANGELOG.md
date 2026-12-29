# CHANGELOG

## Emoji Cheatsheet
- :pencil2: doc updates
- :bug: when fixing a bug
- :rocket: when making general improvements
- :white_check_mark: when adding tests
- :arrow_up: when upgrading dependencies
- :tada: when adding new features

## Version History

### Pending Release

### v11.6.0 - 2026-11-29

- :tada: Add the `mission-file:read` permission - reading the files of a Mission (its file list and the files in its archive) - Credit Fazar Echi - BTY-2026-12-26-Layer-Token-Mission-Read-Returns-Features-And-Logs

### v11.5.1 - 2026-11-25

- :bug: Fix failing lint error

### v11.5.0 - 2026-11-25

- :bug: `fetch()` & `CloudTAKAPI.fetch()` attached the Layer token to any absolute URL - the token is now only sent to the origin of `ETL_API`
- :bug: A Layer environment that failed validation in `env()` was thrown, and logged, in full - secrets included. The error now carries only the path & message of the first failure
- :arrow_up: Require `@tak-ps/node-safeurl` v1.11.0 - guards the connect address against DNS rebinding and drops credential headers on a cross-origin redirect
- :arrow_up: Update `@tak-ps/serverless-http` to v4 - unmatched webhook routes now return a `404` instead of crashing the Lambda
- :arrow_up: Build & document with TypeScript 7 alone, replacing `typedoc` with `typedoc-ts7`
- :tada: Add `blob` permission - `create`, `read`, `update` & `delete` - for the files & pictures of a CoreEvent or CoreDevice
- :tada: Add `api.Blob` to the CloudTAK SDK - `list`, `get`, `upload`, `update` & `delete` on `/api/core/entity/:entity/blob` with `CoreBlob*` types
- :arrow_up: Regenerate `api-types` from CloudTAK
- :tada: Add `EventSync` - keeps CloudTAK Events, Assignments & Timelines in step with the records of an external system, ending the Events of records that are no longer reported
- :tada: Add `Geocoder` - resolves free form addresses through the CloudTAK Search API, optionally bounded by a `BBox`

### v11.4.1 - 2026-11-24

- :arrow_up: Update all GH Action Dependencies to latest versions

### v11.4.0 - 2026-11-17

- :arrow_up: Migrate to Typescript 7.0 for builds
- :arrow_up: Migrate to OXLint for linting
- :bug: Fix bugs surfaced by OXLint

### v11.3.1 - 2026-11-16

- :tada: Add `stale` to the `CoreDevice` types - seconds after its last update a Device stops being broadcast to TAK clients
- :arrow_up: Regenerate `api-types` from CloudTAK

### v11.3.0 - 2026-11-12

- :rocket: Introduce Comprehensive Mission Permissions

### v11.2.0 - 2026-11-08

- :tada: Add `api.Timeline` to the CloudTAK SDK - `list`, `get`, `create`, `upsert`, `update` & `delete` on `/api/core/entity/:entity/timeline` with `CoreEntityTimeline*` types; `upsert` sends the batch PUT that updates entries in place by `external_id`
- :arrow_up: Regenerate `api-types` from CloudTAK v13.122.1

### v11.1.0 - 2026-11-08

- :tada: Add the `timeline` permission (`create`, `read`, `update`, `delete`) for Core Entity Timeline entries - CloudTAK also requires `event:read` or `device:read` for the Entity's kind, so a Task declaring `timeline:create` must declare that read scope too

### v11.0.0 - 2026-11-04

- :rocket: **Breaking** `capabilities()` always publishes Output schemas as an array of named schemas - a single schema returned by `schema(SchemaType.Output)` is wrapped as `[{ id: 'default', schema }]` for both flows, `Capabilities.schema.output` is typed accordingly and `DEFAULT_SCHEMA_ID` is exported - CloudTAK v14 rejects Tasks that return a single unnamed Output schema
- :arrow_up: Regenerate `api-types` from CloudTAK v14 - the deprecated bare string `external_id` is gone from CoreEvent & CoreDevice requests & responses

### v10.26.0 - 2026-11-01

- :tada: Add a `webhooks.rawBody` option to `TaskBase.init()` & the constructor - when set, `controlWebhooks()` parses form & JSON bodies ahead of the Schema router and keeps the unparsed bytes on `req.rawBody` so a Task can verify an HMAC signature header (ie: Slack, Stripe or GitHub) over the exact body it was computed on

### v10.25.1 - 2026-10-28

- :arrow_up: Update Batch-Schema to support AJV Discriminator Validation

### v10.25.0 - 2026-10-19

- :tada: Add `permissions` to `TaskLayer` and a `task.hasPermission('<permission>:<level>')` helper so a Task can enable functionality based on the grants its Layer holds - `<permission>:*` satisfies every level

### v10.24.1 - 2026-10-15

- :rocket: Regenerate `APITypes` from CloudTAK main - `channels` is optional on `POST /api/core/event` so `api.Event.create()` called with a Layer token may omit it to share the Event with the Channels of the Layer's Connection

### v10.24.0 - 2026-10-15

- :tada: Add a `CloudTAKAPI` SDK (`src/sdk/`) with `Entity`, `Event`, `Device` & Event `Assignment` CRUD typed from the OpenAPI document, `APIAuthToken`/`APIAuthLayer` auth strategies and a `task.api` client on every `TaskBase`
- :rocket: Regenerate `APITypes` from CloudTAK 13.109.2 - adds the Core Event, Device, Board, Assignment & Effect routes - and point `typegen` at the moved `api/derived-types.d.ts`

### v10.23.0 - 2026-10-12

- :tada: Add `attachment` permission with `create` & `read` levels for the CloudTAK Attachments API

### v10.22.2 - 2026-10-07

- :bug: Pass `verbose: true` when validating the outgoing `environment` in `env()` so failures name the field and body, matching the incoming branch

### v10.22.1 - 2026-10-01

- :tada: Add the `StaticCapabilitiesVersion` enum (`1.0` & `1.1`) and restrict the static Capabilities document `version` to it - `1.1` disables Legacy Styling and enforces the Layer Field Mapping UI

### v10.22.0 - 2026-09-28

- :tada: Add the `Email` invocation type - a task that lists `InvocationType.Email` in `static invocation` has its `email()` method called with a parsed `EmailMessage` for each email CloudTAK receives for the Layer
- :tada: Export `Email` with `Email.parse()` & `Email.fetch()`, the `EmailEvent` TypeBox schema and the `EmailMessage`, `EmailAddress` & `EmailAttachment` types
- :tada: Add the `control:email <path>` local command to deliver a `.eml` file to `email()`
- :rocket: Add `email` to `InvocationDefaults` and the optional `email` & `email_senders` fields to the `incoming` config of `TaskLayer`
- :tada: Add the optional `invocations.incoming.email.default.senders` list to the static Capabilities document so a task can ship with the addresses or `@domains` allowed to email it
- :arrow_up: Add `postal-mime` & `@aws-sdk/client-s3`

### v10.21.0 - 2026-09-23

- :tada: Add `assignment` & `effect` permissions for the people assigned to & Devices acting on a Core Event - CloudTAK requires them alongside the `event` permission

### v10.20.0 - 2026-09-16

- :tada: `submit()` accepts a FeatureCollection carrying a `schema` naming one of the task's Output schemas - it is posted to `POST /api/connection/:connection/submit` and the geometry of its Features may be omitted or `null`
- :tada: Export the `SubmitFeature` & `SubmitFeatureCollection` TypeBox schemas describing that submission
- :rocket: Every post of a batched submission carries the ids of all Features in the submission as `uids` so the API can diff against prior state
- :rocket: FeatureCollections without a `schema` are still posted to the legacy `POST /api/layer/:layer/cot` API
- :rocket: `submit()` no longer mutates the submitted `features` array
- :pencil2: Deprecate the `{ schema, items }` record submission, `submitRecords()` and the `SubmitRecords` type - they still post to `POST /api/layer/:layer/submit` unchanged but CloudTAK never implemented that API
- :bug: `uids` no longer carries `null` entries for Features without an `id` - those entries failed validation on the CloudTAK CoT API

### v10.19.0 - 2026-09-16

- :tada: Add the optional `invocations.incoming.email` entry to the static Capabilities document so a task can declare incoming email as a data source

### v10.18.0 - 2026-09-10

- :tada: Add the `board:column` & `board:event` Outgoing types alongside `board`, with `OutgoingBoardMessage`, `OutgoingBoardColumnMessage` & `OutgoingBoardEventMessage` and the matching `OutgoingMessageType` members
- :rocket: Outgoing type strings are now split on their last `:` so a resource may be namespaced - a `<resource>:*` wildcard only covers its own resource

### v10.17.0 - 2026-09-09

- :tada: Add the `group` permission with `read` & `update` levels for the `/api/marti/group` API

### v10.16.0 - 2026-09-01

- :tada: Add suppport for named schemas & the /submit API

### v10.15.0 - 2026-08-26

- :rocket: Add the `search:read` permission

### v10.14.0 - 2026-08-25

- :tada: Add `OUTGOING_TYPES` and `StaticCapabilities.isValidOutgoingType/matchesOutgoingType/isSubscribedOutgoingType` and validate `invocations.outgoing.types`
- :rocket: Move `isValidPermission` to `StaticCapabilities.isValidPermission` (standalone export removed)
- :tada: Add `subscriptions` to `TaskLayer.outgoing`
- :tada: Add typed `OutgoingMessage` envelope (`feature`, `event`, `device`) and `TaskBase.outgoingMessages()` parser

### v10.12.1 - 2026-08-13

- :tada: Add `event` and `device` Permissions

### v10.12.0 - 2026-08-13

- :tada: Add `event` and `device` Permissions

### v10.11.0 - 2026-08-11

- :tada: Add Permissions Validation
- :white_check_mark: Add tests for Permissions Validation

### v10.10.0 - 2026-08-10

- :tada: Add `StaticCapabilities` - the static `capabilities.json` document format authored alongside an ETL task's source code (migrated from CloudTAK `api/common/capabilities.ts`)
- :tada: Add `cloudtak-etl` bin script which builds the ETL container in the current directory, embeds the `capabilities.json` document as an OCI Image Manifest annotation, and pushes it to AWS ECR

### v10.9.0 - 2026-07-04

- :arrow_up: Update node-safeurl for type coercion

### v10.8.0 - 2026-07-01

- :arrow_up: Update node-cot to fix XML escape bugs

### v10.7.0 - 2026-06-11

- :rocket: Introduce anti-SSRF features

### v10.6.0 - 2026-05-20

- :arrow_up: Update Schema to align with CloudTAK@13

### v10.5.0 - 2026-04-13

- :tada: Migrate to Typescript 6.0

### v10.4.0 - 2026-03-04

- :rocket: Add support for opts.archive in this.submit - Ref: https://github.com/dfpc-coe/CloudTAK/pull/1295

### v10.3.0 - 2026-03-04

- :rocket: Update Upstream OpenAPI Types

### v10.2.0 - 2026-03-04

- :rocket: Update Upstream OpenAPI Types

### v10.1.0 - 2026-03-04

- :arrow_up: Update Core Deps

### v10.0.3 - 2026-01-30

- :rocket: Update GH Actions Publisher

### v10.0.2 - 2026-01-30

- :rocket: Update GH Actions Publisher

### v10.0.1 - 2026-01-30

- :rocket: Update GH Actions Publisher

### v10.0.0 - 2026-01-30

- :arrow_up: Update Core Deps
- :rocket: Update Layer Schema
- :rocket: Require NodeJS 24 as a minimum

### v9.26.0 - 2025-12-08

- :arrow_up: Update Core Deps

### v9.25.0 - 2025-11-18

- :arrow_up: Update Core Deps

### v9.24.0

- :tada: Automatically handle failed Schema generation and populate with schema error
- :tada: Automatically populate invocationDefaults where available

### v9.23.1

- :bug: Fix a build error and add `npm run build` to GH Actions

### v9.23.0

- :rocket: Allow setting an input or output Schema error on incoming or outgoing schemas
- :rocket: Allow setting invocation defaults for faster layer configuration

### v9.22.0

- :rocket: Update Layer Schema

### v9.21.0

- :arrow_up: Update Core Deps

### v9.20.0

- :rocket: Move version check inline to allow library use outside of Task context

### v9.19.0

- :rocket: Use node-cot Type

### v9.18.1

- :bug: Fix Type Inference that wasn't loose enough by explicitly setting the type
- :arrow_up: Update core deps

### v9.18.0

- :rocket: Update Ephemeral Type

### v9.17.0

- :rocket: Automatically reset ephemeral store if it fails validation

### v9.16.0

- :rocket: Allow setting arbitrary types in `setEphemeral`

### v9.15.0

- :rocket: Add `ephemeral` function for returning typed values

### v9.14.0

- :arrow_up: Update Core Deps

### v9.13.0

- :tada: Allow getting typed Ephemeral values

### v9.12.1

- :rocket: Update Type Definitions for CloudTAK API

### v9.12.0

- :rocket: Bundle Type Definitions for CloudTAK API

### v9.11.0

- :rocket: Retrieve secret value if running locally connected to an AWS environment

### v9.10.0

- :arrow_up: Update Core Deps

### v9.9.0

- :tada: Setup Internal Environment Update calls

### v9.8.0

- :rocket: Fork serverless library to work with express@5

### v9.7.0

- :rocket: Add Logging Functionality

### v9.6.0

- :rocket: Update webhooks to require Promise return

### v9.5.0

- :rocket: Support running the webhook server locally

### v9.4.0

- :rocket: Include `package.json` in dist/

### v9.3.1

- :bug: Fix type def alongside Fetch Typed Fn

### v9.3.0

- :rocket: Add ability to custom verbosity

### v9.2.0

- :tada: Add ability to set flow type in SetEphem

### v9.1.0

- :arrow_up: Update Express@5

### v9.0.0

- :arrow_up: Require NodeJS @ 22
- :rocket: Return cached Layer object if possible

### v8.3.1

- :arrow_up: Bump core deps

### v8.3.0

- :rocket: Add support for outgoing env calls

### v8.2.1

- :bug: add src/type.ts

### v8.2.0

- :rocket: Unify Type checking in `TypeValidator` class
- :rocket: Add typecasting on by default

### v8.1.2

- :bug: Checking flow compatibility in CLI

### v8.1.1

- :bug: Outgoing Bugfixes

### v8.1.0

- :tada: Wire up SQS Message => this.outgoing

### v8.0.2

- :bug: Fix location of `data` prop in Layer Def

### v8.0.1

- :bug: Fix Ephemeral API URL

### v8.0.0

- :tada: Update to new `incoming` object on Layer

### v7.1.1

- :bug: Fix flow check

### v7.1.0

- :rocket: Add `manual` Invocation Type

### v7.0.0

- :tada: Start to support the concept of Incoming & Outgoing Data Flow types

### v6.8.1

- :bug: Static `webhooks` property should be optional
- :bug: Static `webhooks` property should also be passed the context scope

### v6.8.0

- :bug: Add Context Object for submission

### v6.7.4

- :bug: Add event/context to serverless API

### v6.7.3

- :rocket: Check for invocation support

### v6.7.2

- :arrow_up: Update @openaddresses/batch-schema

### v6.7.1

- :arrow_up: Remove unnecessary dependencies

### v6.7.0

- :tada: Introduce automatic capabilities API & assoc. types
- :tada: Add webhooks functions when `InvocationType.Webhook` is configured

### v6.6.1

- :bug: Fix type bug in `type()` fn

### v6.6.0

- :arrow_up: Update Core Deps

### v6.5.1

- :arrow_up: Update Core Deps

### v6.5.0

- :rocket: Update Request init opts

### v6.4.0

- :rocket: Avoid printing work `Error` when no env file is present for easier log parsing

### v6.3.0

- :rocket: Ensure static `name` value matches remote layer
- :rocket: Automatically apply `end` if a current path is supplied
- :arrow_up: Update Core Deps

### v6.2.0

- :arrow_up: Update Core Deps
- :rocket: Export `InputFeature` directly

### v6.1.0

- :rocket: Fix node-cot peer dep

### v6.0.1

- :bug: Fix array type of InputFeatureCollection

### v6.0.0

- :rocket: Change `submit(FeatureCollection)` to `submit(InputFeatureCollection)`

### v5.2.1

- :rocket: Additional Use ` ofexport type` syntax

### v5.2.0

- :rocket: Use `export type` syntax
- :arrow_up: Update all core deps
- :arrow_up: Update `node-cot@12`

### v5.1.1

- :bug: Fix ephemeral API URL

### v5.1.0

- :tada: Expose Ephemeral key/value API
- :rocket: Use strongly typed Layer Responses
- :arrow_up: Update to latest deps

### v5.0.0

- :rocket: Apply default values if present in `Environment`

### v4.12.0

- :rocket: Pass `fetch` error messages upstream
- :arrow_up: Update all core deps

### v4.11.1

- :rocket: Update Feature

### v4.11.0

- :rocket: Export node-cot `Feature`

### v4.10.2

- :bug: Remove extraneous `await`

### v4.10.1

- :bug: Maintain previous exports

### v4.10.0

- :rocket: Add `Task.env()` function to return validated environment

### v4.9.0

- :rocket: Log Response body if it fails Type Checks

### v4.8.0

- :rocket: Add basic support for JSON Schema String Formats

### v4.7.2

- :bug: Avoid clashing with default fetch use used in index

### v4.7.1

- :rocket: Avoid use of express dependency

### v4.7.0

- :rocket: Expose TypedFetch Interface

### v4.6.0

- :rocket: Update Alert API

### v4.5.0

- :rocket: Hit the API with empty feature collections

### v4.4.0

- :rocket: Update to flat ESLint Config

### v4.3.6

- :bug: Fix DataSync UIDs Gen

### v4.3.5

- :bug: Fix timezone override

### v4.3.4

- :bug: Ensure `schema.properties` is present

### v4.3.3

- :bug: Check for length of timezone

### v4.3.2

- :bug: Additional field checks

### v4.3.1

- :bug: Ignore `No TimeZone` option in config

### v4.3.0

- :rocket: Move `env` to it's own fn to allow env to be pop'd before constructor called

### v4.2.2

- :rocket: Squash instanceof bugs

### v4.2.1

- :rocket: Schema as instance method

### v4.2.0

- :bug: Fix use of this

### v4.1.2

- :arrow_up: Change to deps

### v4.1.1

- :arrow_up: Include minimist types

### v4.1.0

- :tada: Include automatic basic CLI
- :rocket: Allow `schema:output` or `schema:input` for CLI
- :rocket: Automatically parse `.env` if current path is given to `.local(path: string)`

### v4.0.0

- :rocket: `layer() => fetchLayer`
- :rocket: `layer` now stores the output of `fetchLayer` to support internal operations that require it
- :tada: The new Config option is now supported - initially with `timezone` override support

### v3.0.1

- :bug: Add `internal: true`

### v3.0.0

- :rocket: Use new token strategy

### v2.1.0

- :tada: Add generic fetch method

### v2.0.2

- :bug: Fix existance check not being thrown

### v2.0.1

- :bug: Misunderstood Object type -> `JSONSchema6`

### v2.0.0

- :rocket: Schema now returns a `JSONSchema6Object` Type

### v1.4.3

- :arrow_up: Update Base Deps

### v1.4.2

- :arrow_up: Update Base Deps

### v1.4.1

- :bug: Fix how larger submissions are split up and submitted

### v1.4.0

- :rocket: The ETL CoT submission endpoint has a limit of 50mb per submission. To make for a better developer experience, automatically submit in smaller batches

### v1.3.2

- :bug: Include ContentType header for alerts

### v1.3.1

- :bug: small typescript definition fixes

### v1.3.0

- :rocket: Add support for creating Alerts

### v1.2.1

- :tada: Include Event type

### v1.2.0

- :tada: Include static type for layer response

### v1.1.2

- :arrow_up: Update base deps

### v1.1.1

- :arrow_up: Update base deps

### v1.1.0

- :arrow_up: Update base deps
- :rocket: Additional logging

### v1.0.2

- :bug: Return layer as JSON, throwing if the request fails
- :rocket: If doing local dev, automatically create ETL Token

### v1.0.1

- :bug: Add TypeScript build step to release workflow

### v1.0.0

- :rocket: Initial Release
