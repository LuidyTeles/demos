const ENTIDADES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

export const esc = valor => String(valor ?? '').replace(/[&<>"']/g, c => ENTIDADES[c]);

export const icone = nome =>
  `<svg class="icone" aria-hidden="true"><use href="assets/icons.svg#${nome}"></use></svg>`;

export const STATUS = { pago: 'Pago', cancelado: 'Cancelado', devolvido: 'Devolvido' };
