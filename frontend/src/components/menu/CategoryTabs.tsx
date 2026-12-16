'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Pizza, Drumstick, IceCream, Coffee } from 'lucide-react';
import { cn } from '../../lib/utils';
import type { Category, CategoryType } from '../../types';

interface CategoryTabsProps {
  categories: Category[];
  activeCategory: CategoryType | 'all';
  onChange: (type: CategoryType | 'all') => void;
}

const CATEGORY_ICONS: Record<CategoryType, React.ComponentType<{ className?: string }>> = {
  PIZZA: Pizza,
  GALETO: Drumstick,
  SORVETE: IceCream,
  BEBIDA: Coffee,
};

const CATEGORY_LABELS: Record<CategoryType, string> = {
  PIZZA: 'Pizzas',
  GALETO: 'Galeto',
  SORVETE: 'Sorvetes',
  BEBIDA: 'Bebidas',
};

export function CategoryTabs({ categories, activeCategory, onChange }: CategoryTabsProps) {
  // Filtra categorias que têm produtos disponíveis no cardápio
  const availableCategories = Array.isArray(categories)
    ? categories.filter((c) => (c.availableProductCount ?? 0) > 0)
    : [];

  return (
    <div className="sticky top-16 z-40 -mx-4 bg-gray-100 px-4 py-3 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8" aria-label="Categorias do cardápio">
      <div>
        <nav className="flex gap-2 overflow-x-auto scrollbar-hide" role="tablist" aria-label="Categorias">
          {/* Botão "Todos" */}
          <motion.button
            role="tab"
            aria-selected={activeCategory === 'all'}
            aria-controls="panel-all"
            id="tab-all"
            onClick={() => onChange('all')}
            whileTap={{ scale: 0.97 }}
            className={cn(
              'flex min-h-11 items-center gap-2 whitespace-nowrap border border-transparent px-5 py-2.5 text-body font-semibold transition-colors duration-200',
              activeCategory === 'all'
                ? 'bg-cedro-yellow text-cedro-black'
                : 'bg-white text-cedro-black hover:bg-gray-200'
            )}
          >
            Todos
          </motion.button>

          {/* Categorias específicas */}
          <AnimatePresence mode="popLayout">
            {availableCategories.map((category, index) => {
              const catType = category.type as CategoryType;
              const Icon = CATEGORY_ICONS[catType];
              const label = CATEGORY_LABELS[catType];
              const isActive = activeCategory === catType;

              return (
                <motion.button
                  key={category.id}
                  role="tab"
                  aria-selected={isActive}
                  aria-controls={`panel-${catType.toLowerCase()}`}
                  id={`tab-${catType.toLowerCase()}`}
                  onClick={() => onChange(catType)}
                  whileTap={{ scale: 0.97 }}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2, delay: index * 0.05 }}
                  className={cn(
                    'flex min-h-11 items-center gap-2 whitespace-nowrap px-5 py-2.5 text-body font-semibold transition-colors duration-200',
                    isActive
                      ? 'bg-cedro-yellow text-cedro-black'
                      : 'bg-white text-cedro-black hover:bg-gray-200'
                  )}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                  <span>{label}</span>
                  {category.availableProductCount ? (
                    <span className={cn(
                      'rounded-full px-2 py-0.5 text-caption font-medium',
                      isActive
                        ? 'bg-cedro-black text-white'
                        : 'bg-gray-100 text-cedro-black'
                    )}>
                      {category.availableProductCount}
                    </span>
                  ) : null}
                </motion.button>
              );
            })}
          </AnimatePresence>
        </nav>
      </div>
    </div>
  );
}