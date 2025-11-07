import { faker } from '@faker-js/faker';
import { Product } from '../../app/shared/models/product.interface';
import { ProductVariant } from '../../app/shared/models/product-variant.interface';
import { Brand } from '../../app/shared/models/brand.interface';
import { Category } from '../../app/shared/models/category.interface';
import { Gender } from '../../app/shared/models/gender.interface';
import { Material } from '../../app/shared/models/material.interface';
import { Shape } from '../../app/shared/models/shape.interface';
import { Color } from '../../app/shared/models/color.interface';
import { ApiResponse } from '../../app/shared/models/api-response.interface';

// Mock factories
export const createMockBrand = (): Brand => ({
  id: faker.number.int({ min: 1, max: 100 }),
  title: faker.company.name(),
  description: faker.lorem.paragraph(),
  slug: faker.lorem.slug(),
  createdAt: faker.date.past().toISOString(),
  updatedAt: faker.date.recent().toISOString(),
  publishedAt: faker.date.recent().toISOString()
});

export const createMockCategory = (): Category => ({
  id: faker.number.int({ min: 1, max: 100 }),
  title: faker.commerce.department(),
  description: faker.lorem.paragraph(),
  slug: faker.lorem.slug(),
  createdAt: faker.date.past().toISOString(),
  updatedAt: faker.date.recent().toISOString(),
  publishedAt: faker.date.recent().toISOString()
});

export const createMockGender = (): Gender => ({
  id: faker.number.int({ min: 1, max: 3 }),
  name: faker.helpers.arrayElement(['Masculino', 'Femenino', 'Unisex']),
  slug: faker.lorem.slug(),
  createdAt: faker.date.past().toISOString(),
  updatedAt: faker.date.recent().toISOString(),
  publishedAt: faker.date.recent().toISOString()
});

export const createMockMaterial = (): Material => ({
  id: faker.number.int({ min: 1, max: 50 }),
  name: faker.helpers.arrayElement(['Acetato', 'Metal', 'Titanio', 'Plástico']),
  slug: faker.lorem.slug(),
  active: faker.datatype.boolean(),
  createdAt: faker.date.past().toISOString(),
  updatedAt: faker.date.recent().toISOString(),
  publishedAt: faker.date.recent().toISOString()
});

export const createMockShape = (): Shape => ({
  id: faker.number.int({ min: 1, max: 20 }),
  title: faker.helpers.arrayElement(['Rectangular', 'Redondo', 'Aviador', 'Cuadrado']),
  active: faker.datatype.boolean(),
  createdAt: faker.date.past().toISOString(),
  updatedAt: faker.date.recent().toISOString(),
  publishedAt: faker.date.recent().toISOString()
});

export const createMockColor = (): Color => ({
  id: faker.number.int({ min: 1, max: 50 }),
  name: faker.color.human(),
  hex: faker.color.rgb(),
  slug: faker.lorem.slug(),
  createdAt: faker.date.past().toISOString(),
  updatedAt: faker.date.recent().toISOString(),
  publishedAt: faker.date.recent().toISOString()
});

export const createMockProductVariant = (overrides?: Partial<ProductVariant>): ProductVariant => ({
  id: faker.number.int({ min: 1, max: 1000 }),
  documentId: faker.string.uuid(),
  colors: [createMockColor(), createMockColor()],
  images: [
    {
      id: faker.number.int({ min: 1, max: 1000 }),
      documentId: faker.string.uuid(),
      name: faker.system.fileName({ extensionCount: 1 }),
      alternativeText: faker.lorem.sentence(),
      caption: faker.lorem.sentence(),
      width: 400,
      height: 300,
      formats: {
        thumbnail: {
          name: 'thumbnail',
          hash: faker.string.alphanumeric(8),
          ext: '.jpg',
          mime: 'image/jpeg',
          width: 150,
          height: 150,
          size: 15000,
          sizeInBytes: 15000,
          path: null,
          url: faker.image.urlLoremFlickr({ width: 150, height: 150 })
        }
      },
      hash: faker.string.alphanumeric(8),
      ext: '.jpg',
      mime: 'image/jpeg',
      size: 45000,
      url: faker.image.urlLoremFlickr({ width: 400, height: 300 }),
      previewUrl: null,
      provider: 'local',
      provider_metadata: null,
      createdAt: faker.date.past().toISOString(),
      updatedAt: faker.date.recent().toISOString(),
      publishedAt: faker.date.recent().toISOString()
    }
  ],
  createdAt: faker.date.past().toISOString(),
  updatedAt: faker.date.recent().toISOString(),
  publishedAt: faker.date.recent().toISOString(),
  ...overrides
});

export const createMockProduct = (overrides?: Partial<Product>): Product => ({
  id: faker.number.int({ min: 1, max: 1000 }),
  documentId: faker.string.uuid(),
  title: faker.commerce.productName(),
  description: faker.commerce.productDescription(),
  active: faker.datatype.boolean(),
  price: parseFloat(faker.commerce.price({ min: 50, max: 500 })),
  highlight: faker.datatype.boolean(),
  slug: faker.lorem.slug(),
  favorites_count: faker.number.int({ min: 0, max: 100 }),
  views_count: faker.number.int({ min: 0, max: 1000 }),
  has_discount: faker.datatype.boolean(),
  discount_rate: faker.number.int({ min: 0, max: 50 }),
  categories: [createMockCategory()],
  lists: [],
  brand: createMockBrand(),
  shape: createMockShape(),
  genders: [createMockGender()],
  material: createMockMaterial(),
  style: undefined,
  sizes: [],
  product_variants: [createMockProductVariant(), createMockProductVariant()],
  images: null,
  createdAt: faker.date.past().toISOString(),
  updatedAt: faker.date.recent().toISOString(),
  publishedAt: faker.date.recent().toISOString(),
  sku: faker.string.alphanumeric(10).toUpperCase(),
  frontal_shape_size: faker.number.int({ min: 40, max: 60 }).toString(),
  rod_shape_size: faker.number.int({ min: 120, max: 150 }).toString(),
  lens_width: faker.number.int({ min: 45, max: 65 }).toString(),
  lens_height: faker.number.int({ min: 35, max: 55 }).toString(),
  bridge_size: faker.number.int({ min: 15, max: 25 }).toString(),
  image_url: faker.image.urlLoremFlickr({ width: 400, height: 300 }),
  main_image: faker.image.urlLoremFlickr({ width: 600, height: 400 }),
  variants_count: 2,
  ...overrides
});

export const createMockApiResponse = <T>(data: T[], meta?: any): ApiResponse<T> => ({
  data,
  meta: meta || {
    pagination: {
      page: 1,
      pageSize: 25,
      pageCount: 1,
      total: Array.isArray(data) ? data.length : 1
    }
  }
});

// Arrays predefinidos para pruebas
export const mockProducts = Array.from({ length: 5 }, () => createMockProduct());
export const mockBrands = Array.from({ length: 3 }, () => createMockBrand());
export const mockCategories = Array.from({ length: 4 }, () => createMockCategory());
export const mockColors = Array.from({ length: 8 }, () => createMockColor());