// src/controllers/galleryController.js
import prisma from "../prisma.js";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Listar todas as imagens da galeria (público)
 */
export async function listGalleryImages(req, res) {
  try {
    const images = await prisma.galleryImage.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        uploadedBy: {
          select: {
            id: true,
            username: true,
          },
        },
      },
    });

    // Adicionar URL completa para cada imagem
    const imagesWithUrls = images.map((img) => ({
      ...img,
      url: `/uploads/gallery/${img.filename}`,
    }));

    res.json(imagesWithUrls);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erro ao listar imagens da galeria." });
  }
}

/**
 * Obter uma imagem específica por ID
 */
export async function getGalleryImage(req, res) {
  try {
    const id = Number(req.params.id);
    const image = await prisma.galleryImage.findUnique({
      where: { id },
      include: {
        uploadedBy: {
          select: {
            id: true,
            username: true,
          },
        },
      },
    });

    if (!image) {
      return res.status(404).json({ error: "Imagem não encontrada" });
    }

    res.json({
      ...image,
      url: `/uploads/gallery/${image.filename}`,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erro ao obter imagem." });
  }
}

/**
 * Upload de uma nova imagem (admin apenas)
 */
export async function uploadGalleryImage(req, res) {
  try {
    // Verificar se o arquivo foi enviado
    if (!req.file) {
      return res.status(400).json({ error: "Nenhum arquivo foi enviado." });
    }

    const { title, description } = req.body;

    if (!title) {
      // Se não houver título, remover o arquivo
      fs.unlinkSync(req.file.path);
      return res.status(400).json({ error: "O título é obrigatório." });
    }

    // Criar registro na base de dados
    const image = await prisma.galleryImage.create({
      data: {
        title,
        description: description || null,
        filename: req.file.filename,
        mimetype: req.file.mimetype,
        size: req.file.size,
        uploadedById: req.user.id,
      },
      include: {
        uploadedBy: {
          select: {
            id: true,
            username: true,
          },
        },
      },
    });

    res.status(201).json({
      ...image,
      url: `/uploads/gallery/${image.filename}`,
      message: "Imagem carregada com sucesso!",
    });
  } catch (err) {
    console.error(err);
    // Se houver erro, remover o arquivo
    if (req.file) {
      fs.unlinkSync(req.file.path);
    }
    res.status(500).json({ error: "Erro ao fazer upload da imagem." });
  }
}

/**
 * Atualizar informações de uma imagem (admin apenas)
 */
export async function updateGalleryImage(req, res) {
  try {
    const id = Number(req.params.id);
    const { title, description } = req.body;

    const existingImage = await prisma.galleryImage.findUnique({
      where: { id },
    });

    if (!existingImage) {
      return res.status(404).json({ error: "Imagem não encontrada" });
    }

    const updatedImage = await prisma.galleryImage.update({
      where: { id },
      data: {
        title: title || existingImage.title,
        description: description !== undefined ? description : existingImage.description,
      },
      include: {
        uploadedBy: {
          select: {
            id: true,
            username: true,
          },
        },
      },
    });

    res.json({
      ...updatedImage,
      url: `/uploads/gallery/${updatedImage.filename}`,
      message: "Imagem atualizada com sucesso!",
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erro ao atualizar imagem." });
  }
}

/**
 * Deletar uma imagem (admin apenas)
 */
export async function deleteGalleryImage(req, res) {
  try {
    const id = Number(req.params.id);

    const image = await prisma.galleryImage.findUnique({ where: { id } });

    if (!image) {
      return res.status(404).json({ error: "Imagem não encontrada" });
    }

    // Remover arquivo físico
    const filePath = path.join(__dirname, "../../uploads/gallery", image.filename);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    // Remover registro da base de dados
    await prisma.galleryImage.delete({ where: { id } });

    res.json({ message: "Imagem removida com sucesso!" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erro ao remover imagem." });
  }
}
