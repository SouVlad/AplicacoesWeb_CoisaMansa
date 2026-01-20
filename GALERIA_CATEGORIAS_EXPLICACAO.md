# Sistema de Categorias/Pastas na Galeria

## Visão Geral

Implementamos um sistema de organização de imagens na galeria por **categorias** e **anos**. Isso permite dividir as fotos por períodos (2023, 2024, etc.) ou por tipo (Concertos, Estúdio, Backstage, etc.).

---

## Como Funciona

### **Backend**

#### 1. **Schema do Prisma** (`Backend/prisma/schema.prisma`)

Adicionamos dois campos opcionais ao modelo `GalleryImage`:

```prisma
model GalleryImage {
  id          Int      @id @default(autoincrement())
  title       String
  description String?
  filename    String   @unique
  mimetype    String
  size        Int
  category    String?  // Ex: "Concertos", "Estúdio", "Backstage"
  year        Int?     // Ex: 2023, 2024
  uploadedById Int
  uploadedBy  User     @relation(fields: [uploadedById], references: [id])
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}
```

#### 2. **Controller** (`Backend/src/controllers/galleryController.js`)

**Funcionalidades adicionadas:**

- **Filtrar imagens**: `GET /api/gallery?category=Concertos` ou `GET /api/gallery?year=2024`
- **Listar categorias**: `GET /api/gallery/categories` retorna todas as categorias e anos únicos
- **Upload com categoria**: Aceita `category` e `year` no formulário de upload
- **Atualizar categoria**: Permite editar `category` e `year` de imagens existentes

**Exemplo de uso:**

```javascript
// Listar todas imagens de 2024
GET /api/gallery?year=2024

// Listar imagens da categoria "Concertos"
GET /api/gallery?category=Concertos

// Obter categorias e anos disponíveis
GET /api/gallery/categories
// Resposta: { "categories": ["Concertos", "Estúdio"], "years": [2024, 2023] }
```

#### 3. **Rotas** (`Backend/src/routes/gallery.routes.js`)

```javascript
router.get("/", listGalleryImages);           // Com filtros opcionais
router.get("/categories", getGalleryCategories); // Listar categorias/anos
router.post("/", upload.single("image"), uploadGalleryImage); // Upload com categoria
```

---

### **Frontend**

#### 1. **Service** (`Frontend/.../services/gallery.service.ts`)

```typescript
// Buscar com filtros
await galleryService.getAll({ category: '2024' });
await galleryService.getAll({ year: 2024 });

// Upload com categoria e ano
await galleryService.upload(file, {
  title: 'Concerto em Viana',
  category: 'Concertos',
  year: 2024
});

// Obter categorias disponíveis
const { categories, years } = await galleryService.getCategories();
```

#### 2. **Página da Galeria** (`Frontend/.../pages/public/GalleryPage.tsx`)

**Funcionalidades:**

- **Filtros dinâmicos**: Dropdowns para filtrar por ano e categoria
- **Upload com metadata**: Campos para definir categoria e ano ao fazer upload
- **Atualização automática**: Quando adiciona uma imagem, os filtros atualizam automaticamente
- **Exibição de metadata**: Mostra categoria e ano nas miniaturas

---

## Como Usar

### **Para Admins - Fazer Upload:**

1. Aceder à galeria
2. Clicar em "Upload Imagem"
3. Preencher:
   - **Título**: Nome da imagem
   - **Descrição**: Informação adicional (opcional)
   - **Categoria**: Ex: "Concertos", "Estúdio", "Backstage"
   - **Ano**: Ex: 2024
4. Selecionar ficheiro e fazer upload

### **Para Visitantes - Filtrar:**

1. Aceder à galeria
2. Usar os dropdowns no topo:
   - **Todos os Anos** → Selecionar ano específico (2024, 2023, etc.)
   - **Todas as Categorias** → Selecionar categoria específica

---

## Exemplos de Organização

### **Por Ano:**
```
📁 2024
  - Concerto em Lisboa
  - Sessão de gravação
  - Festival Rock

📁 2023
  - Tour de verão
  - Backstage Porto
```

### **Por Categoria:**
```
📁 Concertos
  - Lisboa 2024
  - Porto 2023

📁 Estúdio
  - Gravação álbum 2024
  - Sessions acústicas

📁 Backstage
  - Preparação concerto
  - Meet & Greet
```

### **Combinado (Categoria + Ano):**
```
Filtro: Categoria = "Concertos" + Ano = 2024
  - Apenas concertos de 2024
```

---

## Migração da Base de Dados

Depois de alterar o schema, é necessário criar uma migration:

```bash
cd Backend
npx prisma migrate dev --name add_gallery_categories
```

Isto irá:
1. Criar uma nova migration
2. Adicionar os campos `category` e `year` à tabela `GalleryImage`
3. Atualizar o Prisma Client

---

## Estrutura de Dados

### **Exemplo de imagem na base de dados:**

```json
{
  "id": 1,
  "title": "Concerto em Viana do Castelo",
  "description": "Festival de verão 2024",
  "filename": "abc123.jpg",
  "mimetype": "image/jpeg",
  "size": 1048576,
  "category": "Concertos",
  "year": 2024,
  "uploadedById": 1,
  "uploadedBy": {
    "id": 1,
    "username": "admin"
  },
  "createdAt": "2024-08-15T20:00:00.000Z",
  "updatedAt": "2024-08-15T20:00:00.000Z"
}
```

---

## Vantagens desta Abordagem

✅ **Flexível**: Pode criar categorias livremente (sem enum rígido)  
✅ **Filtros dinâmicos**: Frontend mostra apenas categorias que existem  
✅ **Organização clara**: Fácil encontrar fotos de um período específico  
✅ **Escalável**: Funciona bem com centenas de imagens  
✅ **Opcional**: Campos não obrigatórios - pode fazer upload sem categoria  

---

## Melhorias Futuras (Opcional)

1. **Subcategorias**: Ex: "Concertos > 2024 > Verão"
2. **Tags múltiplas**: Uma imagem pode ter várias tags
3. **Álbuns**: Agrupar várias imagens num "álbum"
4. **Ordenação**: Ordenar por data, título, categoria
5. **Pesquisa**: Pesquisar por título ou descrição
