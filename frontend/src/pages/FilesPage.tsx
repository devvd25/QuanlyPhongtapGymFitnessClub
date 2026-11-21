import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Download,
  Eye,
  FileText,
  FolderOpen,
  Image as ImageIcon,
  Trash2,
  Upload,
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { filesApi } from '../api/filesApi';
import { ApiError } from '../api/http';
import type { FileResponseDto } from '../types/file';
import { validateUploadFile } from '../utils/validators';
import { formatDateTime, formatFileSize } from '../utils/format';
import { AppShell } from '../components/layout/AppShell';
import { BlockCard } from '../components/ui/BlockCard';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { EmptyState, ErrorBanner, SkeletonBlock } from '../components/ui/Feedback';
import { useToast } from '../components/ui/ToastProvider';

export function FilesPage() {
  const { t, lang } = useLanguage();
  const { isAdmin } = useAuth();
  const { showToast } = useToast();
  const queryClient = useQueryClient();

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [clientError, setClientError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [deletingFile, setDeletingFile] = useState<FileResponseDto | null>(null);

  const [previewTarget, setPreviewTarget] = useState<FileResponseDto | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);

  const filesQuery = useQuery({
    queryKey: ['files'],
    queryFn: () => filesApi.getAll(),
  });

  const uploadMutation = useMutation({
    mutationFn: (file: File) => filesApi.upload(file),
    onSuccess: () => {
      showToast('success', t.files.uploadSuccess);
      setSelectedFile(null);
      setClientError(null);
      queryClient.invalidateQueries({ queryKey: ['files'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
    onError: (err) => {
      const msg = err instanceof ApiError ? err.message : t.common.networkError;
      setClientError(msg);
      showToast('error', msg, err instanceof ApiError ? err.traceId : undefined);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => filesApi.delete(id),
    onSuccess: () => {
      showToast('success', t.common.deletedSuccess);
      setDeletingFile(null);
      queryClient.invalidateQueries({ queryKey: ['files'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
    onError: (err) => {
      const msg = err instanceof ApiError ? err.message : t.common.networkError;
      showToast('error', msg, err instanceof ApiError ? err.traceId : undefined);
    },
  });

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleFilePick = (file: File | undefined) => {
    if (!file) return;
    const validationErr = validateUploadFile(file, t);
    setSelectedFile(file);
    setClientError(validationErr);
  };

  const handleUploadSubmit = () => {
    const validationErr = validateUploadFile(selectedFile, t);
    if (validationErr || !selectedFile) {
      setClientError(validationErr);
      return;
    }
    setClientError(null);
    uploadMutation.mutate(selectedFile);
  };

  const handleDownload = async (file: FileResponseDto) => {
    try {
      const { blob, fileName } = await filesApi.downloadBlob(file.id);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName ?? file.fileName;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      showToast(
        'error',
        err instanceof ApiError ? err.message : t.common.networkError,
        err instanceof ApiError ? err.traceId : undefined
      );
    }
  };

  const handlePreview = async (file: FileResponseDto) => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
    setPreviewTarget(file);
    setPreviewLoading(true);
    try {
      const { blob } = await filesApi.downloadBlob(file.id);
      const url = URL.createObjectURL(blob);
      setPreviewUrl(url);
    } catch (err) {
      showToast('error', err instanceof ApiError ? err.message : t.common.networkError);
      setPreviewTarget(null);
    } finally {
      setPreviewLoading(false);
    }
  };

  const closePreview = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
    setPreviewTarget(null);
  };

  const files = filesQuery.data ?? [];

  return (
    <AppShell title={t.files.title} subtitle={t.files.subtitle}>
      {/* Upload Dropzone */}
      <BlockCard accent="primary" className="space-y-4">
        <h2 className="font-display text-2xl font-bold uppercase text-white">
          {t.files.uploadTitle}
        </h2>

        <label
          htmlFor="file-upload-input"
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            handleFilePick(e.dataTransfer.files?.[0]);
          }}
          className={`flex min-h-[140px] cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed p-6 text-center transition-colors ${
            isDragging
              ? 'border-[var(--color-primary)] bg-orange-950/20'
              : 'border-[var(--border-strong)] bg-[var(--bg-surface)] hover:border-[var(--color-primary)]'
          }`}
        >
          <Upload className="h-8 w-8 text-[var(--color-primary)]" aria-hidden="true" />
          <p className="text-sm font-semibold text-white">{t.files.dropzonePrompt}</p>
          <p className="text-xs text-[var(--text-muted)]">{t.files.dropzoneHint}</p>
          <input
            id="file-upload-input"
            type="file"
            accept=".jpg,.jpeg,.png,.gif,.webp,.pdf,.docx"
            className="sr-only"
            onChange={(e) => handleFilePick(e.target.files?.[0])}
          />
        </label>

        {clientError ? (
          <div role="alert" className="rounded-lg border border-red-500/50 bg-red-950/40 p-3 text-sm text-red-200">
            {clientError}
          </div>
        ) : null}

        {selectedFile ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-input)] px-4 py-3">
            <div className="min-w-0 text-sm">
              <p className="truncate font-semibold text-white">
                {t.files.selectedFile}: {selectedFile.name}
              </p>
              <p className="text-xs text-[var(--text-muted)] tabular-nums">
                {formatFileSize(selectedFile.size)}
              </p>
            </div>
            <Button
              disabled={Boolean(clientError)}
              loading={uploadMutation.isPending}
              icon={<Upload className="h-4 w-4" />}
              onClick={handleUploadSubmit}
            >
              {uploadMutation.isPending ? t.files.uploading : t.files.uploadButton}
            </Button>
          </div>
        ) : null}
      </BlockCard>

      {filesQuery.error ? (
        <ErrorBanner error={filesQuery.error} onRetry={() => filesQuery.refetch()} />
      ) : null}

      {filesQuery.isLoading ? (
        <SkeletonBlock className="h-48" />
      ) : files.length === 0 ? (
        <EmptyState icon={<FolderOpen className="h-6 w-6" />} message={t.files.emptyFiles} />
      ) : (
        <BlockCard>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] text-xs uppercase text-[var(--text-muted)]">
                  <th className="py-3 pr-3">ID</th>
                  <th className="py-3 pr-3">{t.files.fileName}</th>
                  <th className="py-3 pr-3">{t.files.contentType}</th>
                  <th className="py-3 pr-3">{t.files.fileSize}</th>
                  <th className="py-3 pr-3">{t.files.uploadedAt}</th>
                  <th className="py-3 text-right">{t.common.actions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {files.map((file) => {
                  const isImage = file.contentType?.startsWith('image/');
                  return (
                    <tr key={file.id} className="hover:bg-[var(--bg-card-elevated)]/60">
                      <td className="py-3 pr-3 tabular-nums text-[var(--text-muted)]">#{file.id}</td>
                      <td className="py-3 pr-3">
                        <div className="flex items-center gap-2">
                          {isImage ? (
                            <ImageIcon className="h-4 w-4 shrink-0 text-[var(--color-primary)]" aria-hidden="true" />
                          ) : (
                            <FileText className="h-4 w-4 shrink-0 text-[var(--color-secondary)]" aria-hidden="true" />
                          )}
                          <span className="font-semibold text-white">{file.fileName}</span>
                        </div>
                      </td>
                      <td className="py-3 pr-3">
                        <Badge tone={isImage ? 'primary' : 'secondary'}>
                          {file.contentType || 'application/octet-stream'}
                        </Badge>
                      </td>
                      <td className="py-3 pr-3 tabular-nums text-[var(--text-secondary)]">
                        {formatFileSize(file.size)}
                      </td>
                      <td className="py-3 pr-3 text-xs tabular-nums text-[var(--text-muted)]">
                        {formatDateTime(file.uploadedAt, lang)}
                      </td>
                      <td className="py-3 text-right">
                        <div className="inline-flex items-center justify-end gap-2">
                          {isImage ? (
                            <Button
                              variant="outline"
                              size="sm"
                              icon={<Eye className="h-4 w-4" />}
                              onClick={() => handlePreview(file)}
                            >
                              {t.files.previewButton}
                            </Button>
                          ) : null}
                          <Button
                            variant="secondary"
                            size="sm"
                            icon={<Download className="h-4 w-4" />}
                            onClick={() => handleDownload(file)}
                          >
                            {t.files.downloadButton}
                          </Button>
                          <button
                            type="button"
                            disabled={!isAdmin}
                            title={!isAdmin ? t.auth.adminRequiredNotice : t.common.delete}
                            onClick={() => setDeletingFile(file)}
                            aria-label={`${t.common.delete} ${file.fileName}`}
                            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[var(--border-subtle)] text-red-300 hover:border-red-500 hover:bg-red-950/50 disabled:opacity-40"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </BlockCard>
      )}

      {/* Image Preview Modal */}
      <Modal
        open={Boolean(previewTarget)}
        onClose={closePreview}
        title={`${t.files.previewTitle} — ${previewTarget?.fileName ?? ''}`}
      >
        {previewLoading ? (
          <SkeletonBlock className="h-64" />
        ) : previewUrl ? (
          <div className="flex flex-col items-center gap-4">
            <img
              src={previewUrl}
              alt={previewTarget?.fileName ?? 'Preview'}
              className="max-h-[65dvh] rounded-lg border border-[var(--border-subtle)] object-contain"
            />
            {previewTarget ? (
              <Button
                icon={<Download className="h-4 w-4" />}
                onClick={() => handleDownload(previewTarget)}
              >
                {t.files.downloadButton}
              </Button>
            ) : null}
          </div>
        ) : (
          <p className="text-sm text-[var(--text-muted)]">{t.files.noPreview}</p>
        )}
      </Modal>

      {/* Delete File Confirmation Modal */}
      <Modal
        open={Boolean(deletingFile)}
        onClose={() => setDeletingFile(null)}
        title={t.common.confirmDelete}
        maxWidthClass="max-w-md"
      >
        {deletingFile ? (
          <div className="space-y-5">
            <p className="text-sm text-[var(--text-secondary)]">
              {t.files.deleteConfirm.replace('{name}', deletingFile.fileName)}
            </p>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setDeletingFile(null)}>
                {t.common.cancel}
              </Button>
              <Button
                variant="danger"
                loading={deleteMutation.isPending}
                onClick={() => deleteMutation.mutate(deletingFile.id)}
              >
                {t.common.delete}
              </Button>
            </div>
          </div>
        ) : null}
      </Modal>
    </AppShell>
  );
}
