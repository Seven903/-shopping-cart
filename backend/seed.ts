import * as bcrypt from 'bcrypt';
import { Sequelize } from 'sequelize-typescript';
import { User, UserRole } from './src/database/models/user.model';
import { RefreshToken } from './src/database/models/refresh-token.model';
import { Product } from './src/database/models/product.model';
import { Order } from './src/database/models/order.model';
import { OrderItem } from './src/database/models/order-item.model';

async function main() {
  const sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: process.env.DATABASE_PATH || './data/shopping-cart.sqlite',
    logging: false,
    models: [User, RefreshToken, Product, Order, OrderItem],
  });

  await sequelize.sync({ force: true });

  const hashedPassword = await bcrypt.hash('Teste1234', 10);

  await User.create({
    name: 'Admin',
    email: 'admin@email.com',
    password: hashedPassword,
    role: UserRole.ADMIN,
  });

  await User.create({
    name: 'Usuário',
    email: 'user@email.com',
    password: hashedPassword,
    role: UserRole.USER,
  });

  const products = [
    {
      name: 'Fone Bluetooth Pro',
      price: 249.9,
      description: 'Fone de ouvido sem fio com cancelamento de ruído ativo e 30h de bateria.',
      image: 'https://picsum.photos/seed/headphone/400/400',
      category: 'Áudio',
      stock: 10,
    },
    {
      name: 'Teclado Mecânico RGB',
      price: 399.9,
      description: 'Teclado mecânico compacto com switches azuis e iluminação RGB por tecla.',
      image: 'https://picsum.photos/seed/keyboard/400/400',
      category: 'Periféricos',
      stock: 8,
    },
    {
      name: 'Mouse Gamer 8000DPI',
      price: 189.9,
      description: 'Mouse óptico com 8 botões programáveis, 8000DPI e peso ajustável.',
      image: 'https://picsum.photos/seed/mouse/400/400',
      category: 'Periféricos',
      stock: 15,
    },
    {
      name: 'Monitor 27" 4K',
      price: 2199.9,
      description: 'Monitor IPS 27 polegadas com resolução 4K UHD e suporte HDR10.',
      image: 'https://picsum.photos/seed/monitor/400/400',
      category: 'Monitores',
      stock: 5,
    },
    {
      name: 'Webcam HD 1080p',
      price: 159.9,
      description: 'Webcam com resolução Full HD, microfone embutido e foco automático.',
      image: 'https://picsum.photos/seed/webcam/400/400',
      category: 'Áudio',
      stock: 12,
    },
    {
      name: 'Caixa de Som Portátil',
      price: 129.9,
      description: 'Caixa de som Bluetooth à prova d\'água com 12h de reprodução.',
      image: 'https://picsum.photos/seed/speaker/400/400',
      category: 'Áudio',
      stock: 20,
    },
  ];

  for (const product of products) {
    await Product.create(product);
  }

  console.log('Seed completed: 2 users, 6 products');
  await sequelize.close();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
