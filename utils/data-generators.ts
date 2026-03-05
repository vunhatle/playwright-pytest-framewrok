import { faker } from '@faker-js/faker';

/**
 * Test data generators using Faker.js
 */

export class TestDataGenerator {
  /**
   * Generate random user data
   */
  static generateUser(overrides?: Partial<any>) {
    return {
      firstName: faker.person.firstName(),
      lastName: faker.person.lastName(),
      email: faker.internet.email(),
      password: faker.internet.password({ length: 12, memorable: false }),
      phone: faker.phone.number(),
      avatar: faker.image.avatar(),
      username: faker.internet.userName(),
      ...overrides,
    };
  }

  /**
   * Generate multiple users
   */
  static generateUsers(count: number, overrides?: Partial<any>) {
    return Array.from({ length: count }, () =>
      this.generateUser(overrides)
    );
  }

  /**
   * Generate random email
   */
  static generateEmail(domain?: string) {
    return faker.internet.email({ provider: domain });
  }

  /**
   * Generate random password (strong)
   */
  static generatePassword(length: number = 16) {
    return faker.internet.password({
      length,
      memorable: false,
      pattern: /[A-Za-z0-9!@#$%^&*]/,
    });
  }

  /**
   * Generate product data
   */
  static generateProduct(overrides?: Partial<any>) {
    return {
      name: faker.commerce.productName(),
      description: faker.commerce.productDescription(),
      price: parseFloat(faker.commerce.price()),
      category: faker.commerce.department(),
      sku: faker.string.alphanumeric(10).toUpperCase(),
      rating: parseFloat(faker.datatype.float({ min: 1, max: 5, precision: 0.1 }).toFixed(1)),
      inStock: faker.datatype.boolean(),
      image: faker.image.url(),
      ...overrides,
    };
  }

  /**
   * Generate order data
   */
  static generateOrder(overrides?: Partial<any>) {
    return {
      orderId: faker.string.uuid(),
      customerId: faker.string.uuid(),
      orderDate: faker.date.past(),
      totalAmount: parseFloat(faker.commerce.price()),
      status: faker.helpers.arrayElement(['pending', 'confirmed', 'shipped', 'delivered']),
      items: faker.datatype.number({ min: 1, max: 10 }),
      ...overrides,
    };
  }

  /**
   * Generate address data
   */
  static generateAddress(overrides?: Partial<any>) {
    return {
      street: faker.location.streetAddress(),
      city: faker.location.city(),
      state: faker.location.state(),
      zipCode: faker.location.zipCode(),
      country: faker.location.country(),
      latitude: parseFloat(faker.location.latitude().toString()),
      longitude: parseFloat(faker.location.longitude().toString()),
      ...overrides,
    };
  }

  /**
   * Generate company data
   */
  static generateCompany(overrides?: Partial<any>) {
    return {
      name: faker.company.name(),
      industry: faker.company.buzzPhrase(),
      website: faker.internet.url(),
      email: faker.internet.email(),
      phone: faker.phone.number(),
      employees: faker.datatype.number({ min: 10, max: 10000 }),
      foundedYear: faker.datatype.number({ min: 1950, max: 2024 }),
      ...overrides,
    };
  }

  /**
   * Generate credit card data
   */
  static generateCreditCard(overrides?: Partial<any>) {
    return {
      cardNumber: faker.finance.creditCardNumber(),
      cardholderName: faker.person.fullName(),
      expiryDate: faker.date.future().toLocaleDateString('en-US', {
        month: '2-digit',
        year: '2-digit',
      }),
      cvv: faker.string.numeric(3),
      ...overrides,
    };
  }

  /**
   * Generate random number in range
   */
  static generateNumber(min: number, max: number) {
    return faker.datatype.number({ min, max });
  }

  /**
   * Generate random string
   */
  static generateString(length: number = 10, pattern?: RegExp) {
    return faker.string.alphanumeric(length);
  }

  /**
   * Generate random boolean
   */
  static generateBoolean() {
    return faker.datatype.boolean();
  }

  /**
   * Generate random date
   */
  static generateDate(pastYears: number = 5) {
    return faker.date.past({ years: pastYears });
  }

  /**
   * Generate random phone number
   */
  static generatePhoneNumber() {
    return faker.phone.number();
  }

  /**
   * Generate random URL
   */
  static generateUrl() {
    return faker.internet.url();
  }

  /**
   * Generate random color
   */
  static generateColor() {
    return faker.color.rgb();
  }

  /**
   * Generate random name
   */
  static generateName() {
    return faker.person.fullName();
  }

  /**
   * Generate random image URL
   */
  static generateImageUrl(width: number = 640, height: number = 480) {
    return faker.image.url({ width, height });
  }

  /**
   * Generate random sentence
   */
  static generateSentence() {
    return faker.lorem.sentence();
  }

  /**
   * Generate random paragraph
   */
  static generateParagraph() {
    return faker.lorem.paragraph();
  }

  /**
   * Generate database seed data
   */
  static generateBulkUsers(count: number, overrides?: Partial<any>) {
    return this.generateUsers(count, overrides);
  }

  /**
   * Generate test scenario data
   */
  static generateTestScenario(overrides?: Partial<any>) {
    return {
      user: this.generateUser(),
      product: this.generateProduct(),
      order: this.generateOrder(),
      address: this.generateAddress(),
      timestamp: new Date().toISOString(),
      ...overrides,
    };
  }
}

export default TestDataGenerator;
