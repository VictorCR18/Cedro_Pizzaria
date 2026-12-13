import { Link } from 'react-router-dom';
import { Truck, ShieldCheck, Headphones, Facebook, Instagram, MessageSquare, MapPin, Phone, Mail } from 'lucide-react';
import { Container } from './Container';
import { Logo } from './Logo';

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-kaleo-black text-white" role="contentinfo">
      <Container className="py-16 lg:py-24">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="lg:col-span-1">
            <Logo className="mb-6" />
            <p className="text-body text-gray-300 mb-6 max-w-xs">
              Pizzas artesanais e sorvetes feitos com ingredientes selecionados. Entrega rápida no conforto da sua casa.
            </p>
            <div className="flex gap-4">
              <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="text-gray-300 hover:text-kaleo-yellow transition-colors" aria-label="Instagram">
                <Instagram className="h-5 w-5" />
              </a>
              <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="text-gray-300 hover:text-kaleo-yellow transition-colors" aria-label="Facebook">
                <Facebook className="h-5 w-5" />
              </a>
              <a href="https://wa.me/5585999458074" target="_blank" rel="noopener noreferrer" className="text-gray-300 hover:text-kaleo-yellow transition-colors" aria-label="WhatsApp">
                <MessageSquare className="h-5 w-5" />
              </a>
            </div>
          </div>

          {/* Links Rápidos */}
          <nav aria-label="Navegação do rodapé">
            <h3 className="font-semibold text-body-lg mb-4">Navegação</h3>
            <ul className="space-y-3" role="list">
              <li><a href="/#cardapio" className="text-body text-gray-300 hover:text-kaleo-yellow transition-colors">Cardápio</a></li>
              <li><a href="/#sobre" className="text-body text-gray-300 hover:text-kaleo-yellow transition-colors">Sobre</a></li>
              <li><a href="/#contato" className="text-body text-gray-300 hover:text-kaleo-yellow transition-colors">Contato</a></li>
              <li><Link to="/admin/login" className="text-body text-gray-300 hover:text-kaleo-yellow transition-colors">Área administrativa</Link></li>
            </ul>
          </nav>

          {/* Contato */}
          <address aria-label="Informações de contato" className="not-italic">
            <h3 className="font-semibold text-body-lg mb-4">Contato</h3>
            <ul className="space-y-3 text-body text-gray-300" role="list">
              <li className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-kaleo-yellow shrink-0 mt-0.5" aria-hidden="true" />
                <span>Rua das Pizzas, 123 - Centro, Fortaleza - CE</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="h-5 w-5 text-kaleo-yellow shrink-0" aria-hidden="true" />
                <a href="tel:+5585999458074" className="hover:text-kaleo-yellow transition-colors">(85) 99945-8074</a>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="h-5 w-5 text-kaleo-yellow shrink-0" aria-hidden="true" />
                <a href="mailto:contato@kaleopizzaria.com" className="hover:text-kaleo-yellow transition-colors">contato@kaleopizzaria.com</a>
              </li>
            </ul>
          </address>

          {/* Destaques */}
          <div>
            <h3 className="font-semibold text-body-lg mb-4">Por que a Kaleo</h3>
            <ul className="space-y-4" role="list">
              <li className="flex items-start gap-3">
                <Truck className="h-5 w-5 text-kaleo-yellow shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <h4 className="font-medium text-body">Entrega rápida</h4>
                  <p className="text-body-sm text-gray-300">Chega quentinha na sua casa em até 45 min</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <ShieldCheck className="h-5 w-5 text-kaleo-yellow shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <h4 className="font-medium text-body">Ingredientes frescos</h4>
                  <p className="text-body-sm text-gray-300">Selecionamos os melhores ingredientes diariamente</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Headphones className="h-5 w-5 text-kaleo-yellow shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <h4 className="font-medium text-body">Atendimento humano</h4>
                  <p className="text-body-sm text-gray-300">Estamos aqui para tornar seu pedido perfeito</p>
                </div>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-body-sm text-gray-400">
            © {currentYear} Kaleo Pizzaria. Todos os direitos reservados.
          </p>
          <p className="text-body-sm text-gray-400">
            Feito para quem ama pizza
          </p>
        </div>
      </Container>
    </footer>
  );
}