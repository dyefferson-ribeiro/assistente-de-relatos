// Esquemas de validação (biblioteca Zod).
// Um esquema descreve o formato que um dado PRECISA ter. Usamos em dois lugares:
// 1. no que chega do navegador (nunca confiar no que vem de fora);
// 2. no que volta da IA (a IA pode errar o formato).

import { z } from 'zod';
import { NOMES_CAMPOS, LIMITE_PERGUNTAS } from './checklist.js';

export const AREAS = ['checkout_pagamento', 'area_de_membros', 'links_creator', 'painel_produtor', 'outro'];
export const PERFIS = ['comprador', 'produtor', 'creator', 'atendente', 'interno'];
export const FREQUENCIAS = ['sempre', 'as_vezes', 'uma_vez', 'nao_informado'];
export const ABRANGENCIAS = ['so_uma_pessoa', 'varios_usuarios', 'nao_informado'];
export const GRAVIDADES = ['critica', 'alta', 'media', 'baixa'];
export const CONFIANCAS = ['alta', 'media', 'baixa'];

// Texto com espaços das pontas removidos e tamanho máximo (proteção contra textos gigantes).
const texto = (maximo) => z.string().trim().max(maximo);

// ---------- O que chega do navegador ----------

export const ItemHistorico = z.object({
  pergunta: texto(300),
  campo_alvo: z.enum(NOMES_CAMPOS),
  resposta: texto(500),
  nao_sei: z.boolean().default(false),
});

export const PedidoEntrevista = z.object({
  relato: texto(2000).min(5, 'Descreva o problema com pelo menos 5 caracteres.'),
  // Quem está com o problema (o cliente atendido).
  perfil: z.enum(PERFIS).default('comprador'),
  historico: z.array(ItemHistorico).max(LIMITE_PERGUNTAS).default([]),
});

// ---------- O que volta da IA ----------

export const RespostaEntrevistaIa = z.object({
  acao: z.enum(['perguntar', 'concluir']),
  pergunta: texto(300).default(''),
  campo_alvo: z.enum(NOMES_CAMPOS).nullable().default(null),
  respostas_rapidas: z.array(texto(40)).max(4).default([]),
  // Nomes desconhecidos são filtrados depois, no código.
  campos_coletados: z.array(z.string()).default([]),
});

export const RelatorioIa = z.object({
  titulo: texto(120).min(3),
  area: z.enum(AREAS),
  passos_para_reproduzir: z.array(texto(200)).min(1).max(10),
  resultado_esperado: texto(300),
  resultado_obtido: texto(300),
  mensagem_de_erro: texto(300),
  ambiente: z.object({
    dispositivo: texto(60),
    sistema: texto(60),
    navegador: texto(60),
    app_ou_site: texto(60),
  }),
  frequencia: z.enum(FREQUENCIAS),
  abrangencia: z.enum(ABRANGENCIAS),
  gravidade_sugerida: z.object({
    nivel: z.enum(GRAVIDADES),
    justificativa: texto(300),
  }),
});

export const DuplicadoIa = z.object({
  bug_id: z.string().nullable(),
  confianca: z.enum(CONFIANCAS),
  justificativa: texto(300),
});

// Transforma os erros do Zod numa lista simples para devolver ao navegador.
export function listarErros(erroZod) {
  return erroZod.issues.map((problema) => ({
    campo: problema.path.join('.'),
    mensagem: problema.message,
  }));
}
