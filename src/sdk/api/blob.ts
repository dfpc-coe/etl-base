import Commands from '../commands.js';
import type {
    StandardResponse,
    CoreBlob,
    CoreBlobList,
    CoreBlobListQuery,
    CoreBlobUpdate,
    CoreBlobUpload
} from './types.js';

/**
 * Files & pictures of a Core Entity - `/api/core/entity/:entity/blob`
 *
 * The route is kind-agnostic - every method also requires `event:read` or
 * `device:read` for the kind of the Entity
 */
export default class BlobCommands extends Commands {
    static path(entity: string, blob?: string): string {
        const base = `/api/core/entity/${encodeURIComponent(entity)}/blob`;

        return blob === undefined ? base : `${base}/${encodeURIComponent(blob)}`;
    }

    /**
     * List the Blobs of an Entity
     *
     * Layer tokens require `blob:read`
     */
    async list(entity: string, query: Partial<CoreBlobListQuery> = {}): Promise<CoreBlobList> {
        return this.api.fetch<CoreBlobList>(this.url(BlobCommands.path(entity), query));
    }

    /**
     * Get the metadata of a Blob
     *
     * Layer tokens require `blob:read`
     */
    async get(entity: string, blob: string): Promise<CoreBlob> {
        return this.api.fetch<CoreBlob>(this.url(BlobCommands.path(entity, blob)));
    }

    /**
     * Upload a file - every call creates a new Blob, so a source that is
     * replayed should compare against {@link list} first. Remarks, location
     * & capture time are set with {@link update}
     *
     * Layer tokens require `blob:create`
     */
    async upload(entity: string, file: CoreBlobUpload): Promise<CoreBlob> {
        const form = new FormData();
        form.append('file', new Blob([file.content], { type: file.mime }), file.name);

        // node-safeurl's fetch does not recognise the global FormData, so it is encoded here
        const encoded = new Response(form);

        return this.api.fetch<CoreBlob>(this.url(BlobCommands.path(entity)), {
            method: 'POST',
            headers: { 'Content-Type': encoded.headers.get('content-type') || 'multipart/form-data' },
            body: new Uint8Array(await encoded.arrayBuffer())
        });
    }

    /**
     * Update the metadata of a Blob - only the fields provided are changed
     *
     * Layer tokens require `blob:update`
     */
    async update(entity: string, blob: string, body: CoreBlobUpdate): Promise<CoreBlob> {
        return this.api.fetch<CoreBlob>(this.url(BlobCommands.path(entity, blob)), {
            method: 'PATCH',
            body
        });
    }

    /**
     * Remove a Blob from an Entity
     *
     * Layer tokens require `blob:delete`
     */
    async delete(entity: string, blob: string): Promise<StandardResponse> {
        return this.api.fetch<StandardResponse>(this.url(BlobCommands.path(entity, blob)), {
            method: 'DELETE'
        });
    }
}
