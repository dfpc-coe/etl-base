<h1 align=center>ETL Base</h1>

<p align=center>Helper library for building NodeJS based ETL Lambdas</p>

The [ETL Server](https://github.com/dfpc-coe/CloudTAK) is designed to manage and run
Lambda Container Images that perform various ETL functions to convert data into
formats that are more easily ingestible via TAK.

The ETL server can run runtimes of any language but helper functions are primarily
written in [NodeJS](https://nodejs.org/en). This library serves as both a usable
base for removing much of the boilerplate to interacting with the TAK ETL service,
as well as serving as a (hopefully) straightforward and readable example for how
services in other languages could be written

## Building & Pushing ETL Containers

This package exposes a `cloudtak-etl` script which builds the ETL Container Image
in the current directory and pushes it to the AWS ECR repository used by a CloudTAK
instance to run ETL Tasks.

The ETL repo must contain a `Dockerfile` as well as a `capabilities.json` document
(validated against the `StaticCapabilities` schema exported by this package) which
is embedded in the OCI Image Manifest as a `com.cloudtak.capabilities` annotation
and later read by the CloudTAK API directly from ECR.

Note that this static, build-time document is distinct from the live Capabilities
document (the `Capabilities` export of this package) which a deployed task returns
when invoked with a `capabilities` event: the static document describes a task
version before it is ever deployed, while the live document reflects the runtime
environment schemas of the running image.

The document's `version` field selects the format version (the `StaticCapabilitiesVersion`
enum exported by this package):

| Version | Notes                                                                 |
| ------- | --------------------------------------------------------------------- |
| `1.0`   | The current default                                                   |
| `1.1`   | Disables Legacy Styling and enforces the new Layer Field Mapping UI   |

```sh
export AWS_REGION='us-east-1'
export AWS_ACCOUNT_ID='123456789012'
export Environment='prod' # Optional - defaults to prod

npx cloudtak-etl
```

The image is tagged as `tak-vpc-<Environment>-cloudtak-tasks:<repo name>-v<package.json version>`

### Outgoing Types

A task that provides the `Outgoing` data flow declares the resource types it
accepts under `invocations.outgoing.types` in its `capabilities.json`. A type is
expressed as `<resource>:<action>` and must be one of the `OUTGOING_TYPES` exported
by this package (see `StaticCapabilities.isValidOutgoingType()` & `StaticCapabilities.isSubscribedOutgoingType()`) (`<resource>:*` covers every action):

| Resource       | Actions                      | Delivered as                                                          |
| -------------- | ---------------------------- | --------------------------------------------------------------------- |
| `feature`      | `*`                          | Streaming CoT Features from the Layer Connection                      |
| `event`        | `create`, `update`, `delete` | CoreEvents sharing a Channel with the Connection                      |
| `device`       | `create`, `update`, `delete` | CoreDevices sharing a Channel with the Connection                     |
| `board`        | `create`, `update`, `delete` | CoreEvent Boards of a Channel the Connection has active               |
| `board:column` | `create`, `update`, `delete` | Columns of those Boards                                               |
| `board:event`  | `create`, `update`, `delete` | CoreEvents placed on, moved between Columns of, or removed from those Boards |

The action is the segment after the last `:` and a wildcard only covers its own
resource - `board:*` does not deliver `board:column:*` or `board:event:*` messages.

When an Outgoing Layer is created in CloudTAK it subscribes to a subset of the
declared types (`layer.outgoing.subscriptions`) and only receives SQS records for
those. Records are parsed into a typed `OutgoingMessage` with `TaskBase.outgoingMessages()`:

```ts
async outgoing(event: Lambda.SQSEvent): Promise<boolean> {
    for (const message of Task.outgoingMessages(event)) {
        if (message.type === OutgoingMessageType.Feature) {
            // message.xml, message.geojson
        } else if (message.type === OutgoingMessageType.Event) {
            // message.action, message.channels, message.data
        }
    }

    return true;
}
```

### Incoming Email

A task that lists `InvocationType.Email` in its `static invocation`, and declares
`invocations.incoming.email` in its `capabilities.json`, can be given an email
address in CloudTAK. Each email sent to that address is parsed and delivered to
the task's `email()` method:

```ts
export default class Task extends ETL {
    static invocation = [ InvocationType.Email ];

    async email(message: EmailMessage): Promise<void> {
        // message.from, message.to, message.cc, message.subject, message.date
        // message.text, message.html, message.headers
        // message.attachments[].filename, .mimeType, .content (Buffer)
        // message.raw (Buffer), message.ses.mail, message.ses.receipt
    }
}
```

A task built for a known source can declare the senders a new Layer allows by
default in its `capabilities.json` - each entry is an address or an `@domain`, and
an omitted or empty list allows any sender:

```json
"email": {
    "description": "Receives dispatch pages by email",
    "default": {
        "enabled": true,
        "senders": ["cad@county.gov", "@agency.org"]
    }
}
```

The allowed senders of a Layer are enforced by CloudTAK against the `From` header
before the task is invoked. That header is set by the sender, so a task handling
sensitive data should also check the verdicts in `message.ses.receipt`.

CloudTAK may deliver the same email more than once, `message.id` is stable across
deliveries.

A `.eml` file can be delivered to `email()` locally with:

```sh
node dist/task.js control:email ./message.eml
```

## API

The ETL Base Class is designed to be extended by classes performing ETL functions.

The following is an example of as simple an ETL service as possible that shows
how this extension is performed.

```ts
import { Type } from '@sinclair/typebox';
import ETL, { TaskLayer, Event, SchemaType, handler as internal, local, DataFlowType, InvocationType } from '@tak-ps/etl';

export default class Task extends ETL {
    static name = 'etl-example';
    static flow = [ DataFlowType.Incoming, DataFlowType.Outgoing ];
    static invocation = [ InvocationType.Schedule ];

    schema(
        type: SchemaType = SchemaType.Input,
        flow: DataFlowType = DataFlowType.Incoming
    ): Promise<TSchema>
        if (flow === DataFlowType.Incoming && type === SchemaType.Input) {
            return Type.Object({
                password: Type.String({
                    description: 'The password for the service'
                })
            });
        } else if (flow === DataFlowType.Outgoing && type === SchemaType.Input) {
            return Type.Object({
                callSign: Type.String({
                    description: 'The CallSign of the returned point'
                })
            });
        } else {
            // A single Output schema is published to CloudTAK as the named schema `default` -
            // return an array of `{ id, schema }` entries to describe multiple Feature shapes
            return Type.Object({});
        }
    }

    async control(): Promise<void> {
        // Provided function to obtain all environment config as defined by a user in the UI
        const layer = await this.fetchLayer();

        // The Layer object contains all the properties as defined by the Get Layer API
        const environment = layer.environent;

        // Layer permissions are <permission>:<level> pairs - gate optional functionality
        // on the grants the Layer holds rather than catching a 403 from CloudTAK
        if (await this.hasPermission('video:create')) {
            // ...
        }

        // Provided submit function to submit geospatial features to be converted to CoT
        // See format overview: https://github.com/tak-ps/node-cot#geojson-spec
        await this.submit({
            "type": "FeatureCollection",
            "features": [{
                "type": "Feature",
                "properties": {
                    callsign: environment.CallSign
                },
                "geometry": {
                    "type": "Point",
                    "coordinates": [1.0, 2.0]
                }
            }]
        });

        // A FeatureCollection with a `schema` is posted to the Connection submit API
        // where CloudTAK maps its Features by the Layer's Field Mapping for that schema
        // Features without a geometry are accepted here
        await this.submit({
            "type": "FeatureCollection",
            "schema": "device",
            "features": [{
                "id": "device-1",
                "type": "Feature",
                "properties": {
                    callsign: environment.CallSign
                }
            }]
        });
    }
}

// Optionally allow CLI calls
await local(new Task(), import.meta.url);
export async function handler(event: Event = {}, context?: unknown) {
    return await internal(new Task(), event, context);
}
```

### CloudTAK SDK

Every task carries a `CloudTAKAPI` client at `this.api`, authenticated with the
Layer token the ETL server provides. Its groups mirror the CloudTAK routes and
their request & response types are derived from the CloudTAK OpenAPI document,
so a type error here means the API has changed.

```ts
import type { CoreEvent } from '@tak-ps/etl';

const event: CoreEvent = await this.api.Event.get('<uuid>');

await this.api.Event.update(event.id, { priority: 'high' });

const devices = await this.api.Device.list({ limit: 50, channel: [1, 5] });

// Entity is the kind-agnostic base of Event & Device
await this.api.Entity.delete(EntityKind.DEVICE, devices.items[0].id);

// People assigned to an Event
const assignees = await this.api.Assignment.list(event.id);
await this.api.Assignment.create(event.id, { name: 'Alice', role: 'Incident Commander', remarks: '' });

// Timeline entries of an Event or Device - replaying a source feed with stable
// external IDs upserts in place, so the same entry is never written twice
await this.api.Timeline.upsert(event.id, [{
    type: 'unit', occurred: '2026-11-08T17:02:11Z', author: 'COM7',
    body: 'En Route', metadata: { unit: 'E1', status: 'En Route' }, external_id: 'cad-log-8812'
}]);

// Files & pictures of an Event or Device
const photo = await this.api.Blob.upload(event.id, { name: 'scene.jpg', mime: 'image/jpeg', content: buffer });
await this.api.Blob.update(event.id, photo.id, { remarks: 'North side', captured: '2026-11-08T17:02:11Z' });
```

Outside of a task the client is created directly - `APIAuthToken` sends any
CloudTAK token as a Bearer and `APIAuthLayer` signs a Layer token for a
CloudTAK dev server on localhost:

```ts
import { CloudTAKAPI, APIAuthToken, APIAuthLayer } from '@tak-ps/etl';

const api = await CloudTAKAPI.init('http://localhost:5001', new APIAuthLayer(12));
// or from the ETL_API & ETL_TOKEN environment variables
const api = CloudTAKAPI.fromEnv();
```

Each method documents the Layer permission (`event:read`, `device:update`...)
the token must carry. A non-2xx response is thrown as a `batch-error` `Err`
with the API's status and message.

#### Syncing an external system to Events

`EventSync` keeps one Event per record of an external system - a CAD call, an
alert - along with its Assignments and Timeline. Records are matched by
external ID, unchanged records cost no API calls and the Events of records
that are no longer reported are ended. `Geocoder` places records that arrive
with an address but no coordinates and requires the `search:read` permission.

```ts
import { EventSync, EventCacheSchema, Geocoder } from '@tak-ps/etl';

const ephemeral = await this.ephemeral(Type.Object({ events: Type.Optional(EventCacheSchema) }));

const sync = new EventSync(this.api, ephemeral.events ?? {}, {
    system: 'my-cad',
    marker: 'My CAD Unit',
    expireHours: 1
});

const geocoder = new Geocoder({ api: this.etl.api, fetch: (url) => this.fetch(url), bbox: null });

for (const call of calls) {
    const coordinates = await geocoder.locate(call.address);
    if (!coordinates) continue;

    await sync.sync({
        external: call.id,
        event: {
            name: EventSync.clampName(call.title),
            type: '10034000001100000000',
            priority: EventSync.priorityOf(call.priority),
            geometry: { type: 'Point', coordinates },
            location: call.address,
            remarks: call.narrative,
            metadata: {}
        },
        assignees: call.units.map((unit) => ({ name: unit, role: '' }))
    });
}

await sync.end();

await this.setEphemeral({ events: sync.cache });
```

### API

The API documentation is generated automatically by any commit to the `main` branch.

Documentation for the API can be found at [dfpc-coe.github.io/etl-base](https://dfpc-coe.github.io/etl-base/)

