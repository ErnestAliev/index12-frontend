import { computed, onBeforeUnmount, ref, watch } from "vue";
import { teamApi, teamError, useTeamChatStore } from "@/stores/teamChatStore";
import { cacheTeamMedia, getTeamMedia } from "@/utils/teamMediaCache";
import { deviceFile } from "@/utils/deviceFiles";
const previewable = (file) =>
  /^(image\/(png|jpeg|webp|gif)|application\/pdf)$/.test(file?.mimeType || "");
export function useTeamMedia({ getScope, fetchFile, recordViews = true } = {}) {
  const chat = useTeamChatStore();
  const scope = computed(() => {
    if (getScope) return getScope();
    return chat.me?.status === "active" && chat.me?.workspaceId && chat.me?.actorId
      ? JSON.stringify([chat.me.workspaceId, chat.me.actorId])
      : "";
  });
  const preview = ref(null);
  let ticket = 0,
    disposed = false,
    currentFile,
    queue = [],
    warming = false;
  const controllers = new Set();
  function closePreview() {
    ++ticket;
    if (preview.value?.url) URL.revokeObjectURL(preview.value.url);
    preview.value = null;
  }
  async function describe(file) {
    if (fetchFile) return file;
    const { data } = await teamApi.get(`/files/${encodeURIComponent(file.fileId)}/content`, {
      params: { metadataOnly: true }, headers: { 'x-index12-workspace-id': chat.me?.workspaceId },
    });
    return { ...file, ...data.file };
  }
  async function persistPdf(file, { editId, expectedVersion }) {
    const identity = scope.value, t = ticket, source = currentFile;
    if (fetchFile || !identity || !source?.fileId || !preview.value?.canEditContent) throw Error('Сохранение этого вложения недоступно');
    const controller = new AbortController(); controllers.add(controller);
    try {
      const { data } = await teamApi.put(`/files/${encodeURIComponent(source.fileId)}/content`, file, {
        headers: { 'Content-Type': 'application/octet-stream', 'x-index12-workspace-id': chat.me.workspaceId,
          'x-file-content-version': String(expectedVersion), 'x-file-edit-id': editId },
        signal: controller.signal, timeout: 60000,
      });
      if (disposed || identity !== scope.value || t !== ticket) throw Error('Сеанс чата изменился');
      const metadata = { ...source, ...data.file }, prepared = deviceFile(file, metadata);
      cacheTeamMedia(identity, metadata, prepared); currentFile = metadata;
      const oldUrl = preview.value.url;
      preview.value = { ...preview.value, ...metadata, file: prepared, url: URL.createObjectURL(prepared), savePdf: persistPdf, error: '' };
      if (oldUrl) URL.revokeObjectURL(oldUrl);
      return metadata;
    } finally { controllers.delete(controller); }
  }
  async function bytes(file) {
    const identity = scope.value,
      workspaceId = chat.me?.workspaceId;
    if (!identity) throw Error("Войдите в приложение");
    return getTeamMedia(identity, file, async () => {
      const controller = new AbortController();
      controllers.add(controller);
      try {
        const data = fetchFile
          ? await fetchFile(file, controller.signal)
          : (await teamApi.get(`/files/${file.fileId}`, {
              responseType: "blob",
              params: { contentVersion: file.contentVersion || 0 },
              signal: controller.signal,
              headers: { "x-index12-workspace-id": workspaceId },
            })).data;
        if (disposed || identity !== scope.value)
          throw Error("Сеанс чата изменился");
        return new Blob([data], {
          type: file.mimeType || "application/octet-stream",
        });
      } finally {
        controllers.delete(controller);
      }
    });
  }
  async function download(file) {
    closePreview();
    currentFile = file;
    const t = ticket,
      identity = scope.value;
    preview.value = {
      name: file.name,
      mimeType: file.mimeType || "application/octet-stream",
      size: file.size,
      url: "",
      error: "",
    };
    try {
      const metadata = await describe(file);
      if (disposed || t !== ticket || identity !== scope.value) return;
      currentFile = metadata;
      const blob = await bytes(metadata);
      if (disposed || t !== ticket || identity !== scope.value) return;
      const prepared = deviceFile(blob, metadata), url = URL.createObjectURL(prepared);
      preview.value = {
          ...metadata,
          savePdf: !fetchFile && metadata.canEditContent ? persistPdf : undefined,
          name: metadata.name,
          mimeType: metadata.mimeType || "application/octet-stream",
          size: blob.size,
          file: prepared,
          url,
          error: "",
      };
      // Only an explicit open counts. Warming thumbnails never enters this path;
      // private Codex/calendar transports have their own scope and do not report here.
      if (recordViews && !getScope && !fetchFile)
        void teamApi.post(`/files/library/${file.fileId}/view`).catch(() => {});
    } catch (e) {
      if (disposed || t !== ticket || identity !== scope.value) return;
      preview.value = { ...preview.value, error: teamError(e) };
    }
  }
  function cacheUpload(file, blob) {
    cacheTeamMedia(scope.value, file, blob);
  }
  async function warm() {
    if (warming) return;
    warming = true;
    try {
      while (queue.length && !disposed && scope.value) {
        const file = queue.shift();
        try {
          await bytes(file);
        } catch {
          /* Opening retries a failed preload. */
        }
      }
    } finally {
      warming = false;
    }
  }
  function prefetch(files) {
    for (const file of files)
      if (previewable(file) && !queue.some((f) => f.fileId === file.fileId))
        queue.push(file);
    void warm();
  }
  function cancel() {
    closePreview();
    queue = [];
    for (const controller of controllers) controller.abort();
  }
  watch(scope, cancel);
  onBeforeUnmount(() => {
    disposed = true;
    cancel();
  });
  return {
    readFile: async (file) => {
      const identity = scope.value;
      const metadata = await describe(file);
      if (disposed || !identity || identity !== scope.value) throw Error('Сеанс чата изменился');
      const blob = await bytes(metadata);
      if (disposed || !identity || identity !== scope.value) throw Error('Сеанс чата изменился');
      return deviceFile(blob, metadata);
    },
    preview,
    closePreview,
    download,
    retryPreview: () => currentFile && download(currentFile),
    cacheUpload,
    prefetch,
  };
}
