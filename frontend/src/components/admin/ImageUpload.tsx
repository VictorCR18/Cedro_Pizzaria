'use client';

import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, X, Cloud, CheckCircle } from 'lucide-react';
import { isAxiosError } from 'axios';
import { api } from '../../services/api';
import { toast } from 'sonner';
import { cn } from '../../lib/utils';

interface ImageUploadProps {
  value: string | null;
  onChange: (url: string | null, uploadedId?: string) => void | Promise<void>;
  onRemove?: () => void;
  onUploadingChange?: (isUploading: boolean) => void;
  disabled?: boolean;
  accept?: string;
  maxSizeMB?: number;
}

export function ImageUpload({
  value,
  onChange,
  onRemove,
  onUploadingChange,
  disabled,
  accept = 'image/*',
  maxSizeMB = 5,
}: ImageUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const validateFile = useCallback((file: File): string | null => {
    if (!file.type.startsWith('image/')) {
      return 'O arquivo deve ser uma imagem';
    }
    if (file.size > maxSizeMB * 1024 * 1024) {
      return `A imagem deve ter no máximo ${maxSizeMB}MB`;
    }
    return null;
  }, [maxSizeMB]);

  const handleUpload = async (file: File) => {
    if (isUploading) return;

    const error = validateFile(file);
    if (error) {
      toast.error(error);
      return;
    }

    setIsUploading(true);
    onUploadingChange?.(true);
    try {
      const result = await api.uploadImage(file);
      await onChange(result.url, result.id);
      toast.success('Imagem enviada com sucesso!');
    } catch (error) {
      const message = isAxiosError<{ error?: string }>(error)
        ? error.response?.data?.error ?? 'Não foi possível enviar a imagem. Tente novamente.'
        : error instanceof Error ? error.message : 'Erro ao enviar imagem';
      toast.error(message);
    } finally {
      setIsUploading(false);
      onUploadingChange?.(false);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleUpload(file);
    if (e.target) e.target.value = '';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!disabled) setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (disabled) return;

    const file = e.dataTransfer.files[0];
    if (file) handleUpload(file);
  };

  const handleRemove = async () => {
    try {
      await onChange(null);
      onRemove?.();
      toast.success('Imagem removida');
    } catch (error) {
      const message = isAxiosError<{ error?: string }>(error)
        ? error.response?.data?.error ?? 'Não foi possível remover a imagem. Tente novamente.'
        : error instanceof Error ? error.message : 'Erro ao remover imagem';
      toast.error(message);
    }
  };

  const displayUrl = value;

  return (
    <div className="w-full">
      {/* Drop Zone / Preview */}
      <div
        className={cn(
          'relative aspect-[4/3] rounded-2xl border-2 transition-all',
          disabled
            ? 'bg-gray-50 border-gray-200 cursor-not-allowed'
            : isDragging
            ? 'border-kaleo-yellow bg-kaleo-yellow/5'
            : 'border-gray-200 bg-white hover:border-gray-300'
        )}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => !disabled && !isUploading && fileInputRef.current?.click()}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept={accept}
          onChange={handleFileSelect}
          className="sr-only"
          disabled={disabled || isUploading}
        />

        <AnimatePresence mode="wait">
          {displayUrl ? (
            <motion.div
              key="preview"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="absolute inset-0 flex items-center justify-center"
            >
              <img
                src={displayUrl}
                alt="Preview"
                className="w-full h-full object-cover rounded-xl"
              />
              {!disabled && (
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={(e) => { e.stopPropagation(); void handleRemove(); }}
                  disabled={isUploading}
                  className="absolute top-2 right-2 p-1.5 rounded-full bg-black/60 text-white hover:bg-black transition-colors"
                  aria-label="Remover imagem"
                >
                  <X className="h-4 w-4" />
                </motion.button>
              )}
              {isUploading && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-xl">
                  <div className="flex flex-col items-center gap-2 text-white">
                    <div className="h-8 w-8 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    <span className="text-body-sm">Enviando...</span>
                  </div>
                </div>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="w-full h-full flex flex-col items-center justify-center gap-3 p-6 text-center"
            >
              <div className={cn(
                'p-3 rounded-full bg-gray-100 text-gray-400',
                disabled && 'opacity-50'
              )}>
                <Cloud className="h-8 w-8" />
              </div>
              <div>
                <p className="font-medium text-gray-700">Clique ou arraste uma imagem</p>
                <p className="text-body-sm text-gray-500">
                  PNG, JPG, WebP, AVIF · Máx. {maxSizeMB}MB
                </p>
              </div>
              <Upload className="h-6 w-6 text-gray-300" />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Status */}
      <div className="mt-3 flex items-center gap-3 text-body-sm">
        {isUploading && (
          <div className="flex items-center gap-2 text-kaleo-yellow">
            <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
            <span>Enviando para Cloudflare...</span>
          </div>
        )}
        {displayUrl && !isUploading && (
          <div className="flex items-center gap-2 text-green-600">
            <CheckCircle className="h-4 w-4" />
            <span>Imagem pronta</span>
          </div>
        )}
        {!displayUrl && !isUploading && (
          <span className="text-gray-400">Nenhuma imagem selecionada</span>
        )}
      </div>
    </div>
  );
}