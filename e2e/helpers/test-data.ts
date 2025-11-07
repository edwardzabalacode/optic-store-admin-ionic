import { faker } from '@faker-js/faker';

export interface TestProduct {
  title: string;
  slug: string;
  description: string;
  price: number;
  sku: string;
  brand: number;
  shape: number;
  material: number;
  genders: number[];
  categories?: number[];
  active: boolean;
}

export const createTestProduct = (overrides?: Partial<TestProduct>): TestProduct => {
  const title = faker.commerce.productName();
  return {
    title,
    slug: title.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, ''),
    description: faker.commerce.productDescription() + ' - Descripción detallada para pruebas E2E.',
    price: parseFloat(faker.commerce.price({ min: 50, max: 500, dec: 2 })),
    sku: faker.string.alphanumeric(8).toUpperCase(),
    brand: 1, // Assuming brand ID 1 exists
    shape: 1, // Assuming shape ID 1 exists  
    material: 1, // Assuming material ID 1 exists
    genders: [1], // Assuming gender ID 1 exists
    categories: [],
    active: true,
    ...overrides
  };
};

export const testProducts = {
  basic: createTestProduct({
    title: 'Gafas de Sol Clásicas',
    description: 'Gafas de sol elegantes y funcionales para uso diario. Perfectas para cualquier ocasión.',
    price: 120.00,
    sku: 'GLASSES001'
  }),
  
  premium: createTestProduct({
    title: 'Lentes Premium Collection',
    description: 'Línea premium con materiales de alta calidad y diseño exclusivo. Edición limitada.',
    price: 350.00,
    sku: 'PREMIUM001'
  }),

  sports: createTestProduct({
    title: 'Gafas Deportivas Pro',
    description: 'Diseñadas específicamente para actividades deportivas. Resistentes y ligeras.',
    price: 85.50,
    sku: 'SPORTS001'
  })
};

export const testVariants = [
  {
    colors: [1, 2], // Color IDs that should exist
    images: []
  },
  {
    colors: [3, 4],
    images: []
  }
];

export const mockImageFile = {
  name: 'test-image.jpg',
  content: 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEAYABgAAD/2wBDAAEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQH/2wBDAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQH/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwA/gA',
  size: 1024
};