/**
 * O maior tamanho de página que se pode pedir, em itens. É contrato, e não preferência da tela: um
 * pedido acima dele é recusado antes de ser enviado, e não cortado em silêncio pelo servidor.
 */
export const MAX_PAGE_SIZE = 100;
