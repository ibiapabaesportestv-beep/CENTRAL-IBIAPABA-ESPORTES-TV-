import {useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent} from 'react';
import {
  Calendar,
  Camera,
  CheckCircle2,
  ImagePlus,
  Instagram,
  RefreshCw,
  ShieldCheck,
  Upload,
  User,
  X,
} from 'lucide-react';
import {
  extractGoogleDriveFileId,
  normalizeInstagramTags,
  OFFICIAL_INSTAGRAM_HANDLE,
  sendGalleryPhotoToAppsScript,
} from '../config/sheets';
import type {GalleryPhoto} from '../types';

interface GalleryTabProps {
  photos: GalleryPhoto[];
  isAdmin: boolean;
  isRefreshing: boolean;
  onRefresh: () => void;
}

interface CompressedImageData {
  base64: string;
  dataUrl: string;
  fileType: string;
  width: number;
  height: number;
  sizeKb: number;
}

const MAX_WIDTH = 1600;
const JPEG_QUALITY = 0.9;

function compressImageForUpload(file: File): Promise<CompressedImageData> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('Selecione um arquivo de imagem válido (JPG, PNG ou WebP).'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Não foi possível ler a imagem selecionada.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Não foi possível processar esta imagem.'));
      img.onload = () => {
        const srcW = img.naturalWidth || img.width;
        const srcH = img.naturalHeight || img.height;
        if (srcW === 0 || srcH === 0) {
          reject(new Error('Imagem inválida.'));
          return;
        }

        let targetW = srcW;
        let targetH = srcH;
        if (srcW > MAX_WIDTH) {
          targetW = MAX_WIDTH;
          targetH = Math.round((srcH * MAX_WIDTH) / srcW);
        }

        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Navegador não suportou a compressão da imagem.'));
          return;
        }

        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, targetW, targetH);
        ctx.drawImage(img, 0, 0, targetW, targetH);

        const fileType = 'image/jpeg';
        const dataUrl = canvas.toDataURL(fileType, JPEG_QUALITY);
        const base64 = dataUrl.replace(/^data:image\/[^;]+;base64,/, '');
        const sizeKb = Math.max(1, Math.round((base64.length * 0.75) / 1024));

        resolve({
          base64,
          dataUrl,
          fileType,
          width: targetW,
          height: targetH,
          sizeKb,
        });
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

function buildGalleryImageCandidates(url: string): string[] {
  const candidates: string[] = [];
  const push = (val?: string) => {
    if (val && !candidates.includes(val)) candidates.push(val);
  };

  const driveId = extractGoogleDriveFileId(url);
  if (driveId) {
    push(`https://lh3.googleusercontent.com/d/${driveId}=s1600`);
    push(`https://drive.google.com/thumbnail?id=${driveId}&sz=w1600`);
    push(`https://drive.google.com/uc?export=view&id=${driveId}`);
  }
  push(url);
  return candidates;
}

function ResilientGalleryImage({
  url,
  alt,
  loading = 'lazy',
  className,
  onAllFailed,
}: {
  url: string;
  alt: string;
  loading?: 'lazy' | 'eager';
  className: string;
  onAllFailed?: () => void;
}) {
  const candidates = useMemo(() => buildGalleryImageCandidates(url), [url]);
  const [attempt, setAttempt] = useState(0);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setAttempt(0);
    setFailed(false);
  }, [url]);

  if (failed || candidates.length === 0) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 gap-2 p-4 text-center">
        <Camera className="w-8 h-8 opacity-60" />
        <span className="text-xs">Imagem indisponível</span>
      </div>
    );
  }

  const currentSrc = candidates[Math.min(attempt, candidates.length - 1)];

  return (
    <img
      src={currentSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      crossOrigin="anonymous"
      loading={loading}
      onError={() => {
        if (attempt + 1 < candidates.length) {
          setAttempt((prev) => prev + 1);
        } else {
          setFailed(true);
          onAllFailed?.();
        }
      }}
      className={className}
    />
  );
}

function PhotoCard({
  photo,
  onOpen,
}: {
  photo: GalleryPhoto;
  onOpen: (photo: GalleryPhoto) => void;
}) {
  const [failed, setFailed] = useState(false);
  const isAdminPost = photo.profile === 'Admin';

  return (
    <article
      onClick={() => !failed && onOpen(photo)}
      className="group bg-white rounded-2xl border border-slate-200/80 overflow-hidden flex flex-col hover:border-[#14BE61]/60 hover:shadow-sm transition-all cursor-pointer"
    >
      <div className="relative aspect-[4/3] bg-[#0C142A] overflow-hidden">
        <ResilientGalleryImage
          url={photo.photoUrl}
          alt={photo.caption || `Foto enviada por ${photo.author}`}
          loading="lazy"
          onAllFailed={() => setFailed(true)}
          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
        />

        <span
          className={`absolute top-2.5 left-2.5 px-2.5 py-1 rounded-lg text-[11px] font-bold inline-flex items-center gap-1 shadow-xs ${
            isAdminPost
              ? 'bg-[#0C142A]/90 text-[#14BE61]'
              : 'bg-white/92 text-[#0B8040]'
          }`}
        >
          {isAdminPost ? (
            <ShieldCheck className="w-3 h-3 shrink-0" />
          ) : (
            <User className="w-3 h-3 shrink-0" />
          )}
          {photo.profile}
        </span>
      </div>

      <div className="p-4 flex flex-col flex-1 justify-between gap-3">
        <div className="space-y-2">
          {photo.caption ? (
            <p className="text-sm text-[#0C142A] leading-snug line-clamp-3">
              {photo.caption}
            </p>
          ) : (
            <p className="text-xs text-slate-400 italic">Sem legenda</p>
          )}

          {photo.instagramTags && (
            <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
              {photo.instagramTags
                .split(/\s+/)
                .filter(Boolean)
                .map((tag) => {
                  const username = tag.replace(/^@/, '');
                  return (
                    <a
                      key={tag}
                      href={`https://instagram.com/${encodeURIComponent(username)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0B8040] hover:underline bg-[#14BE61]/10 px-2 py-0.5 rounded-md"
                    >
                      <Instagram className="w-3 h-3 shrink-0" />
                      {tag}
                    </a>
                  );
                })}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 text-xs text-[#505E70]">
          <span className="font-semibold text-[#182945] truncate">{photo.author}</span>
          {photo.date && (
            <span className="inline-flex items-center gap-1 shrink-0 font-mono text-[11px] text-slate-500">
              <Calendar className="w-3 h-3" />
              {photo.date}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}

export function GalleryTab({
  photos,
  isAdmin,
  isRefreshing,
  onRefresh,
}: GalleryTabProps) {
  const [profileFilter, setProfileFilter] = useState<'todos' | 'Admin' | 'Torcedor'>('todos');
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [lightboxPhoto, setLightboxPhoto] = useState<GalleryPhoto | null>(null);

  // Upload form state
  const [author, setAuthor] = useState('');
  const [caption, setCaption] = useState('');
  const [instagramTagsInput, setInstagramTagsInput] = useState('');
  const [compressed, setCompressed] = useState<CompressedImageData | null>(null);
  const [compressing, setCompressing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Close modals with ESC
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxPhoto(null);
        if (!submitting) setShowUploadModal(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [submitting]);

  const filteredPhotos = useMemo(() => {
    if (profileFilter === 'todos') return photos;
    return photos.filter((p) => p.profile === profileFilter);
  }, [photos, profileFilter]);

  const counts = useMemo(() => {
    const adminCount = photos.filter((p) => p.profile === 'Admin').length;
    const fanCount = photos.filter((p) => p.profile === 'Torcedor').length;
    return {all: photos.length, admin: adminCount, fan: fanCount};
  }, [photos]);

  const resetForm = () => {
    setAuthor('');
    setCaption('');
    setInstagramTagsInput('');
    setCompressed(null);
    setFormError(null);
    setSuccessMessage(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const openUploadModal = () => {
    resetForm();
    setShowUploadModal(true);
  };

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    setFormError(null);
    setSuccessMessage(null);
    const file = e.target.files?.[0];
    if (!file) {
      setCompressed(null);
      return;
    }

    setCompressing(true);
    try {
      const result = await compressImageForUpload(file);
      setCompressed(result);
    } catch (err) {
      setCompressed(null);
      setFormError(err instanceof Error ? err.message : 'Erro ao processar a foto.');
    } finally {
      setCompressing(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const trimmedAuthor = author.trim();
    const trimmedCaption = caption.trim();
    const userEnteredHandles = normalizeInstagramTags(instagramTagsInput, false);

    if (trimmedAuthor.length < 2) {
      setFormError('Informe o nome do autor (mínimo 2 caracteres).');
      return;
    }
    if (!trimmedCaption) {
      setFormError('Escreva uma legenda para a sua foto.');
      return;
    }
    if (!userEnteredHandles) {
      setFormError('Informe pelo menos um @ do Instagram para marcar na publicação.');
      return;
    }
    if (!compressed) {
      setFormError('Selecione uma imagem antes de enviar.');
      return;
    }

    const finalInstagramTags = normalizeInstagramTags(userEnteredHandles, true);

    setSubmitting(true);
    try {
      await sendGalleryPhotoToAppsScript({
        author: trimmedAuthor,
        profile: isAdmin ? 'Admin' : 'Torcedor',
        caption: trimmedCaption,
        instagramTags: finalInstagramTags,
        imageBase64: compressed.base64,
        fileType: 'image/jpeg',
      });

      const confirmationMessage = isAdmin
        ? 'Foto enviada com sucesso como Admin! Ela entra aprovada na hora na galeria.'
        : 'Foto enviada com sucesso! Ela aparecerá na galeria assim que for aprovada pelo administrador.';

      setSuccessMessage(confirmationMessage);

      if (isAdmin) {
        window.setTimeout(() => onRefresh(), 1500);
      }
    } catch {
      setFormError('Não foi possível enviar a foto agora. Tente novamente.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header card */}
      <section className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-11 h-11 rounded-xl bg-[#0C142A] text-[#14BE61] flex items-center justify-center shrink-0">
            <Camera className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0C142A] leading-tight">
              Galeria / Mural da Torcida
            </h2>
            <p className="text-xs sm:text-sm text-[#505E70]">
              Bastidores, torcidas e grandes momentos dos campeonatos da região.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onRefresh}
            disabled={isRefreshing}
            className="min-h-[42px] px-3.5 rounded-xl bg-[#EFF3F7] hover:bg-slate-200 text-[#0C142A] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
            Atualizar
          </button>
          <button
            type="button"
            onClick={openUploadModal}
            className="min-h-[42px] px-4 rounded-xl bg-[#14BE61] hover:bg-[#19d16c] text-[#0C142A] text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
          >
            <ImagePlus className="w-4 h-4 shrink-0" />
            Enviar Foto
          </button>
        </div>
      </section>

      {/* Filter row */}
      {photos.length > 0 && (
        <div className="flex items-center gap-2 flex-wrap">
          {(
            [
              {id: 'todos', label: `Todas (${counts.all})`},
              {id: 'Admin', label: `Admin (${counts.admin})`},
              {id: 'Torcedor', label: `Torcedor (${counts.fan})`},
            ] as const
          ).map((f) => {
            const active = profileFilter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setProfileFilter(f.id)}
                className={`min-h-[36px] px-3.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#0C142A] text-white'
                    : 'bg-white border border-slate-200/90 text-[#182945] hover:border-[#14BE61]/60'
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>
      )}

      {/* Photo Grid / Empty state */}
      {filteredPhotos.length === 0 ? (
        <section className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center space-y-3">
          <div className="w-14 h-14 rounded-2xl bg-[#EFF3F7] text-[#0B8040] flex items-center justify-center mx-auto">
            <Camera className="w-7 h-7" />
          </div>
          <h3 className="font-display text-2xl font-bold text-[#0C142A]">
            {photos.length === 0
              ? 'Nenhuma foto aprovada ainda'
              : 'Nenhuma foto nesta categoria'}
          </h3>
          <p className="text-sm text-[#505E70] max-w-md mx-auto">
            {photos.length === 0
              ? 'Seja o primeiro a registrar um momento das arquibancadas ou dos gramados da região!'
              : 'Troque o filtro acima ou envie uma nova foto para o mural.'}
          </p>
          <button
            type="button"
            onClick={openUploadModal}
            className="mt-2 min-h-[44px] px-5 rounded-xl bg-[#0C142A] hover:bg-[#182945] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
          >
            <Upload className="w-4 h-4 text-[#14BE61]" />
            Enviar primeira foto
          </button>
        </section>
      ) : (
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredPhotos.map((photo) => (
            <PhotoCard key={photo.id} photo={photo} onOpen={setLightboxPhoto} />
          ))}
        </section>
      )}

      {/* Upload Photo Modal */}
      {showUploadModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="gallery-upload-title"
          className="fixed inset-0 z-50 bg-[#0C142A]/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => !submitting && setShowUploadModal(false)}
        >
          <div
            className="w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden max-h-[92vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#0C142A] text-white px-5 py-4 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <h3
                  id="gallery-upload-title"
                  className="font-display text-2xl font-extrabold leading-tight"
                >
                  Enviar Foto
                </h3>
                <p className="text-xs text-[#A0ACB5] mt-0.5">
                  {isAdmin
                    ? 'Modo Admin ativo · Aprovação imediata'
                    : 'Moderação ativa · Enviada como Torcedor'}
                </p>
              </div>
              <button
                type="button"
                disabled={submitting}
                onClick={() => setShowUploadModal(false)}
                aria-label="Fechar janela de envio"
                className="min-w-[36px] min-h-[36px] rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto">
              {successMessage ? (
                <div className="rounded-2xl bg-[#14BE61]/12 border border-[#14BE61]/40 p-6 text-center space-y-3">
                  <CheckCircle2 className="w-10 h-10 text-[#0B8040] mx-auto" />
                  <p className="text-sm font-bold text-[#0C142A] leading-relaxed">
                    {successMessage}
                  </p>
                  <div className="flex flex-wrap justify-center gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowUploadModal(false)}
                      className="min-h-[42px] px-4 rounded-xl bg-[#0C142A] hover:bg-[#182945] text-white text-xs sm:text-sm font-bold cursor-pointer"
                    >
                      Voltar para a Galeria
                    </button>
                    <button
                      type="button"
                      onClick={resetForm}
                      className="min-h-[42px] px-4 rounded-xl bg-white border border-slate-300 text-[#0C142A] text-xs sm:text-sm font-semibold hover:bg-slate-50 cursor-pointer"
                    >
                      Enviar outra
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <label className="block">
                    <span className="text-xs font-semibold text-[#182945] block mb-1.5">
                      Nome do Autor *
                    </span>
                    <input
                      type="text"
                      required
                      minLength={2}
                      maxLength={80}
                      value={author}
                      onChange={(e) => setAuthor(e.target.value)}
                      placeholder={isAdmin ? 'Equipe Ibiapaba Esportes TV' : 'Ex: Carlos Eduardo'}
                      className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 bg-slate-50/70 text-sm text-[#0C142A] focus:outline-none focus:ring-2 focus:ring-[#14BE61] focus:bg-white"
                    />
                  </label>

                  <label className="block">
                    <span className="text-xs font-semibold text-[#182945] block mb-1.5">
                      Legenda *
                    </span>
                    <textarea
                      required
                      rows={3}
                      maxLength={300}
                      value={caption}
                      onChange={(e) => setCaption(e.target.value)}
                      placeholder="Conte o momento da foto (jogo, torcida, campo)..."
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/70 text-sm text-[#0C142A] focus:outline-none focus:ring-2 focus:ring-[#14BE61] focus:bg-white resize-none"
                    />
                  </label>

                  <label className="block">
                    <span className="text-xs font-semibold text-[#182945] flex items-center gap-1.5 mb-1.5">
                      <Instagram className="w-3.5 h-3.5 text-[#0B8040]" />
                      Marcar @ no Instagram (obrigatório)
                    </span>
                    <input
                      type="text"
                      required
                      maxLength={300}
                      value={instagramTagsInput}
                      onChange={(e) => setInstagramTagsInput(e.target.value)}
                      placeholder="Ex: @seuinstagram @seutime"
                      className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 bg-slate-50/70 text-sm text-[#0C142A] focus:outline-none focus:ring-2 focus:ring-[#14BE61] focus:bg-white"
                    />
                    <span className="mt-1.5 flex items-start gap-1.5 text-[11px] font-medium text-[#0B8040] bg-[#14BE61]/10 border border-[#14BE61]/30 rounded-lg px-2.5 py-1.5 leading-snug">
                      <Instagram className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      <span>
                        <strong>{OFFICIAL_INSTAGRAM_HANDLE}</strong> já será marcado automaticamente na publicação.
                      </span>
                    </span>
                  </label>

                  <div>
                    <span className="text-xs font-semibold text-[#182945] block mb-1.5">
                      Imagem * (otimizada automaticamente até 1600px)
                    </span>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="sr-only"
                      id="gallery-file-input"
                    />
                    <label
                      htmlFor="gallery-file-input"
                      className="w-full min-h-[112px] rounded-2xl border-2 border-dashed border-slate-300 hover:border-[#14BE61] bg-slate-50/70 flex flex-col items-center justify-center gap-2 p-4 text-center cursor-pointer transition-colors"
                    >
                      {compressing ? (
                        <>
                          <RefreshCw className="w-6 h-6 text-[#0B8040] animate-spin" />
                          <span className="text-xs font-semibold text-[#182945]">
                            Comprimindo imagem para envio rápido...
                          </span>
                        </>
                      ) : compressed ? (
                        <div className="w-full space-y-2">
                          <img
                            src={compressed.dataUrl}
                            alt="Prévia da foto"
                            className="w-full max-h-52 object-cover rounded-xl"
                          />
                          <p className="text-[11px] font-semibold text-[#0B8040]">
                            Pronta: {compressed.width}×{compressed.height}px · ~{compressed.sizeKb} KB (clique para trocar)
                          </p>
                        </div>
                      ) : (
                        <>
                          <ImagePlus className="w-7 h-7 text-[#0B8040]" />
                          <span className="text-xs sm:text-sm font-semibold text-[#0C142A]">
                            Toque para escolher uma foto do celular ou PC
                          </span>
                          <span className="text-[11px] text-slate-500">
                            JPG, PNG ou WebP · redimensionada automaticamente
                          </span>
                        </>
                      )}
                    </label>
                  </div>

                  {formError && (
                    <p
                      role="alert"
                      className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-medium text-red-700"
                    >
                      {formError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={submitting || compressing}
                    className="w-full min-h-[48px] px-5 rounded-xl bg-[#14BE61] hover:bg-[#19d16c] disabled:opacity-60 text-[#0C142A] text-sm font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Upload className="w-4 h-4" />
                    {submitting
                      ? 'Enviando foto...'
                      : isAdmin
                        ? 'Publicar Foto como Admin'
                        : 'Enviar Foto para Moderação'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Lightbox Modal */}
      {lightboxPhoto && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-[#0C142A]/90 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setLightboxPhoto(null)}
        >
          <div
            className="relative max-w-4xl w-full bg-[#0C142A] rounded-2xl overflow-hidden border border-white/15 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxPhoto(null)}
              aria-label="Fechar visualização"
              className="absolute top-3 right-3 z-10 min-w-[40px] min-h-[40px] rounded-xl bg-black/60 hover:bg-black/80 text-white flex items-center justify-center cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="w-full min-h-[260px] max-h-[75vh] bg-black flex items-center justify-center overflow-hidden">
              <ResilientGalleryImage
                url={lightboxPhoto.photoUrl}
                alt={lightboxPhoto.caption || `Foto de ${lightboxPhoto.author}`}
                loading="eager"
                className="w-full max-h-[75vh] object-contain bg-black"
              />
            </div>
            <div className="p-4 sm:p-5 text-white space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span
                    className={`px-2.5 py-0.5 rounded-lg text-[11px] font-bold ${
                      lightboxPhoto.profile === 'Admin'
                        ? 'bg-[#14BE61] text-[#0C142A]'
                        : 'bg-white/15 text-white'
                    }`}
                  >
                    {lightboxPhoto.profile}
                  </span>
                  <span className="font-semibold text-sm">{lightboxPhoto.author}</span>
                </div>
                {lightboxPhoto.date && (
                  <span className="text-xs font-mono text-[#A0ACB5]">
                    {lightboxPhoto.date}
                  </span>
                )}
              </div>
              {lightboxPhoto.caption && (
                <p className="text-sm text-[#E9ECEF]/90 leading-relaxed">
                  {lightboxPhoto.caption}
                </p>
              )}
              {lightboxPhoto.instagramTags && (
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  {lightboxPhoto.instagramTags
                    .split(/\s+/)
                    .filter(Boolean)
                    .map((tag) => {
                      const username = tag.replace(/^@/, '');
                      return (
                        <a
                          key={tag}
                          href={`https://instagram.com/${encodeURIComponent(username)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#14BE61] hover:underline bg-white/10 px-2.5 py-1 rounded-lg"
                        >
                          <Instagram className="w-3.5 h-3.5 shrink-0" />
                          {tag}
                        </a>
                      );
                    })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
