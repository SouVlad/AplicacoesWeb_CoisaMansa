/**
 * Gallery Service
 * Serviço para gerenciar galeria de fotos
 */

import { api } from '@/utils/api';

export interface GalleryImage {
  id: number;
  title: string;
  description?: string;
  filename: string;
  url: string;
  mimetype: string;
  size: number;
  uploadedById: number;
  uploadedBy: {
    id: number;
    username: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface CreateGalleryImageData {
  title: string;
  description?: string;
}

class GalleryService {
  /**
   * Lista todas as imagens da galeria
   */
  async getAll(): Promise<GalleryImage[]> {
    return api.get<GalleryImage[]>('/gallery');
  }

  /**
   * Busca uma imagem específica por ID
   */
  async getById(id: number): Promise<GalleryImage> {
    return api.get<GalleryImage>(`/gallery/${id}`);
  }

  /**
   * Upload de nova imagem
   */
  async upload(file: File, data: CreateGalleryImageData): Promise<GalleryImage> {
    const formData = new FormData();
    formData.append('image', file);
    formData.append('title', data.title);
    
    if (data.description) {
      formData.append('description', data.description);
    }
    
    return api.upload<GalleryImage>('/gallery', formData);
  }

  /**
   * Atualiza informações de uma imagem
   */
  async update(id: number, data: Partial<CreateGalleryImageData>): Promise<GalleryImage> {
    return api.put<GalleryImage>(`/gallery/${id}`, data);
  }

  /**
   * Remove uma imagem da galeria
   */
  async delete(id: number): Promise<void> {
    return api.delete(`/gallery/${id}`);
  }
}

export const galleryService = new GalleryService();
