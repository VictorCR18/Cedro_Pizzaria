'use client';

import { useState } from 'react';
import { motion, MotionConfig } from 'framer-motion';
import { MapPin, Phone, Mail } from 'lucide-react';
import { useCategories } from '../hooks/useCategories';
import { useProducts } from '../hooks/useProducts';
import { useCart } from '../hooks/useCart';
import { CategoryTabs } from '../components/menu/CategoryTabs';
import { ProductGrid } from '../components/menu/ProductGrid';
import { ProductDrawer } from '../components/menu/ProductDrawer';
import { CartDrawer } from '../components/cart/CartDrawer';
import { Hero3D } from '../components/hero/Hero3D';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import { Container } from '../components/layout/Container';
import { SkeletonProductGrid } from '../components/ui/Skeleton';
import type { CategoryType, Product } from '../types';

export function Home() {
  const { data: categories = [], isLoading: categoriesLoading } = useCategories();
  const [activeCategory, setActiveCategory] = useState<CategoryType | 'all'>('all');
  const [selectedProduct, setSelectedProduct] = useState<{ product: Product; onClose: () => void } | null>(null);

  const { data: productsData, isLoading: productsLoading } = useProducts({
    categoryType: activeCategory !== 'all' ? activeCategory : undefined,
    isAvailable: true,
    sortBy: 'popular',
    limit: 20,
  });

  const products = productsData?.data ?? [];
  const { addItem } = useCart();

  const handleAddToCart = (product: Product, quantity = 1, observation = '') => {
    addItem(product, quantity, observation);
  };

  const handleViewDetails = (product: Product) => {
    setSelectedProduct({
      product,
      onClose: () => setSelectedProduct(null),
    });
  };

  return (
    <MotionConfig reducedMotion="user">
    <div className="min-h-screen bg-white">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-cedro-yellow focus:px-5 focus:py-3 focus:font-semibold focus:text-cedro-black"
      >
        Pular para o conteúdo
      </a>
      <Header />

      <main id="main-content" className="pt-16">
        {/* Hero 3D */}
        <Hero3D />

        {/* Cardápio */}
        <section id="cardapio" className="section scroll-mt-16 bg-gray-100" aria-labelledby="menu-heading">
          <Container>
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-100px' }}
              transition={{ duration: 0.6 }}
              className="mb-12 grid gap-4 lg:grid-cols-2 lg:items-end"
            >
              <h2 id="menu-heading" className="font-display font-extrabold text-[clamp(2.5rem,6vw,5rem)] leading-[0.95] tracking-[-0.035em] text-cedro-black">
                Cardápio
              </h2>
              <p className="max-w-md text-body-lg text-cedro-black lg:justify-self-end">
                Pizzas artesanais, sorvetes cremosos e bebidas geladas, todos com ingredientes selecionados.
              </p>
            </motion.div>

            {/* Category Tabs */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
            >
              <CategoryTabs
                categories={categories}
                activeCategory={activeCategory}
                onChange={setActiveCategory}
              />
            </motion.div>

            {/* Product Grid */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              id="product-grid" className="mt-6"
              role="region"
              aria-label="Produtos disponíveis"
            >
              {categoriesLoading || productsLoading ? (
                <SkeletonProductGrid count={8} />
              ) : (
                <ProductGrid
                  products={products}
                  isLoading={productsLoading}
                  onAddToCart={handleAddToCart}
                  onViewDetails={handleViewDetails}
                  emptyMessage={activeCategory !== 'all' ? 'Nenhum produto nesta categoria' : 'Nenhum produto disponível no momento'}
                />
              )}
            </motion.div>
          </Container>
        </section>

        {/* Chamada para pedir */}
        <section className="section bg-cedro-black text-white" aria-labelledby="cta-heading">
          <Container>
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="grid gap-10 lg:grid-cols-[1fr_auto] lg:items-end"
            >
              <div>
                <h2 id="cta-heading" className="font-display font-extrabold text-[clamp(2.5rem,6vw,4.5rem)] leading-none tracking-[-0.03em]">
                  Pronto para pedir?
                </h2>
                <p className="mt-6 max-w-md text-body-lg text-white">
                  Escolha seus favoritos, finalize no carrinho e receba em casa. Pagamento na entrega ou via Pix.
                </p>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row lg:justify-end">
                <a href="#cardapio" className="btn-primary btn-lg">
                  Ver cardápio completo
                </a>
                <a
                  href="https://wa.me/5585999458074"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-lg border-2 border-white text-white hover:bg-white hover:text-cedro-black"
                >
                  Pedir pelo WhatsApp
                </a>
              </div>
            </motion.div>
          </Container>
        </section>

        {/* Sobre / Contato */}
        <section id="sobre" className="section scroll-mt-16" aria-labelledby="about-heading">
          <Container>
            <div className="grid lg:grid-cols-3 gap-12">
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="lg:col-span-2"
              >
                <h2 id="about-heading" className="font-display font-extrabold text-[clamp(2.5rem,6vw,4.5rem)] leading-none tracking-[-0.03em] text-cedro-black mb-8">
                  Sobre a Cedro
                </h2>
                <div className="space-y-4 max-w-xl text-body-lg text-cedro-black">
                  <p>
                    Nasceu da paixão por pizzas artesanais feitas como na Itália:
                    massa fermentada por 24h, molho de tomates San Marzano,
                    mussarela de búfala e ingredientes frescos selecionados diariamente.
                  </p>
                  <p>
                    Nossa massa é aberta à mão, assada em forno a lenha a 400°C,
                    resultando em uma borda aerada, levemente crocante por fora
                    e macia por dentro. O segredo está no tempo e no carinho.
                  </p>
                  <p>
                    Além das pizzas, oferecemos sorvetes artesanais produzidos
                    com frutas da estação e creme de leite fresco. Sem corantes
                    e sem essências artificiais, só o sabor verdadeiro da fruta.
                  </p>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.1 }}
              >
                <h3 className="font-display font-bold text-display-sm text-cedro-black mb-4">Horários</h3>
                <dl className="space-y-3 text-body text-cedro-black">
                  <div className="flex justify-between">
                    <dt>Terça a Quinta</dt>
                    <dd className="font-medium text-cedro-black">18h às 23h</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt>Sexta e Sábado</dt>
                    <dd className="font-medium text-cedro-black">18h às 00h</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt>Domingo</dt>
                    <dd className="font-medium text-cedro-black">18h às 22h</dd>
                  </div>
                  <div className="flex justify-between pt-3">
                    <dt>Segunda</dt>
                    <dd className="font-medium text-cedro-red">Fechado</dd>
                  </div>
                </dl>

                <h3 id="contato" className="scroll-mt-24 font-display font-bold text-display-sm text-cedro-black mt-10 mb-4">Contato</h3>
                <address className="not-italic text-body text-cedro-black space-y-3">
                  <p className="flex items-start gap-3"><MapPin className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />Rua das Pizzas, 123 - Centro</p>
                  <p className="flex items-center gap-3"><Phone className="h-5 w-5 shrink-0" aria-hidden="true" /><a href="tel:+5585999458074" className="underline underline-offset-4">(85) 99945-8074</a></p>
                  <p className="flex items-center gap-3"><Mail className="h-5 w-5 shrink-0" aria-hidden="true" /><a href="mailto:contato@cedropizzaria.com" className="underline underline-offset-4">contato@cedropizzaria.com</a></p>
                </address>
              </motion.div>
            </div>
          </Container>
        </section>
      </main>

      <Footer />

      {/* Product Drawer */}
      {selectedProduct && (
        <ProductDrawer
          product={selectedProduct.product}
          isOpen={true}
          onClose={selectedProduct.onClose}
          onAddToCart={handleAddToCart}
        />
      )}

      {/* Cart Drawer */}
      <CartDrawer />
    </div>
    </MotionConfig>
  );
}