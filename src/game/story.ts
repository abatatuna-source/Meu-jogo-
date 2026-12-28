export type SpeakerId = 'hero' | 'spirit' | 'minotaur' | 'necromancer' | 'golem' | 'boss';

export interface StoryLine {
  speaker: SpeakerId;
  name: string;
  text: string;
}

export const PHASE_STORIES: Record<number, StoryLine[]> = {
  1: [
    {
      speaker: 'spirit',
      name: 'Voz Antiga',
      text: 'Viajante de capuz vermelho... o Portal Perdido adormeceu no fundo destas cavernas.',
    },
    {
      speaker: 'hero',
      name: 'Viajante',
      text: 'Sinto o ar frio vindo das ruínas. Preciso derrotar as criaturas e abrir o caminho.',
    },
    {
      speaker: 'spirit',
      name: 'Voz Antiga',
      text: 'Pegue a chave dourada, derrote os vilões e destranque a porta para seguir até o Boss final.',
    },
  ],
  2: [
    {
      speaker: 'hero',
      name: 'Viajante',
      text: 'Estas passagens parecem um labirinto sem fim... e há gemas brilhando nas sombras.',
    },
    {
      speaker: 'spirit',
      name: 'Voz Antiga',
      text: 'Cuidado com os crânios em chamas. Use o poder do Gelo para congelar os inimigos mais rápidos.',
    },
  ],
  3: [
    {
      speaker: 'hero',
      name: 'Viajante',
      text: 'Jaulas antigas e grades enferrujadas... alguém aprisionou guerreiros aqui há muito tempo.',
    },
    {
      speaker: 'spirit',
      name: 'Voz Antiga',
      text: 'Os cavaleiros de escudo bloqueiam golpes frontais. Use o Fogo para atravessar sua defesa!',
    },
  ],
  4: [
    {
      speaker: 'minotaur',
      name: 'Minotauro',
      text: 'GRRR! Nenhum vivo atravessa este cemitério subterrâneo com seu sangue intacto!',
    },
    {
      speaker: 'hero',
      name: 'Viajante',
      text: 'Não vim para ficar entre estas lápides. Saia do meu caminho!',
    },
  ],
  5: [
    {
      speaker: 'necromancer',
      name: 'Necromante',
      text: 'O Salão do Labirinto pertence às trevas. Seus passos ecoam direto para os espinhos abaixo!',
    },
    {
      speaker: 'hero',
      name: 'Viajante',
      text: 'Meu escudo reflete magia sombria... e vou usar isso contra você.',
    },
  ],
  6: [
    {
      speaker: 'spirit',
      name: 'Voz Antiga',
      text: 'A Câmara dos Cristais está protegida por feixes de energia vermelha.',
    },
    {
      speaker: 'hero',
      name: 'Viajante',
      text: 'Se eu calcular o tempo certo — ou usar o Teleporte — passo ileso por eles.',
    },
  ],
  7: [
    {
      speaker: 'golem',
      name: 'Golem de Pedra',
      text: 'INTRUSO DETECTADO. A FORTALEZA DE GELO NÃO SERÁ VIOLADA.',
    },
    {
      speaker: 'hero',
      name: 'Viajante',
      text: 'Pedra e gelo não param a chama do meu poder. Prepare-se!',
    },
  ],
  8: [
    {
      speaker: 'spirit',
      name: 'Voz Antiga',
      text: 'Você quase alcançou o coração do abismo. Veja o selo azul no chão: ele o lança até o alto.',
    },
    {
      speaker: 'hero',
      name: 'Viajante',
      text: 'O ar ficou ainda mais pesado... o Portal Perdido está logo adiante.',
    },
  ],
  9: [
    {
      speaker: 'hero',
      name: 'Viajante',
      text: 'As últimas catacumbas. Minhas energias estão prontas para o confronto final.',
    },
    {
      speaker: 'spirit',
      name: 'Voz Antiga',
      text: 'Recolha os corações e poções antes de atravessar. A Besta sente a sua aproximação!',
    },
  ],
  10: [
    {
      speaker: 'boss',
      name: 'Besta da Caverna',
      text: 'ROAAAR! Tantos tentaram atravessar o Portal Perdido... e todos viraram cinzas aqui!',
    },
    {
      speaker: 'hero',
      name: 'Viajante',
      text: 'Cheguei até o fim das cavernas. Não volto atrás agora — vou derrotar você!',
    },
    {
      speaker: 'spirit',
      name: 'Voz Antiga',
      text: 'Cuidado com as investidas e ondas de choque! Toda a sua força decide o destino deste mundo.',
    },
  ],
};

export const PHASE_CLEAR_STORIES: Record<number, StoryLine[]> = {
  1: [
    {
      speaker: 'hero',
      name: 'Viajante',
      text: 'Consegui! Passei da Fase 1 — peguei a chave, limpei a entrada e destranquei a porta!',
    },
    {
      speaker: 'spirit',
      name: 'Voz Antiga',
      text: 'Muito bem! Agora avance para a Fase 2: o Labirinto das Gemas. O Boss espera no final.',
    },
  ],
  2: [
    {
      speaker: 'hero',
      name: 'Viajante',
      text: 'Boa! Passei da Fase 2 e saí do Labirinto das Gemas com a chave em mãos!',
    },
    {
      speaker: 'spirit',
      name: 'Voz Antiga',
      text: 'Siga em frente para a Fase 3, a Masmorra das Jaulas. Ainda faltam 7 fases até o Boss!',
    },
  ],
  3: [
    {
      speaker: 'hero',
      name: 'Viajante',
      text: 'Passei da Fase 3! Os cavaleiros da masmorra não conseguiram me parar.',
    },
    {
      speaker: 'spirit',
      name: 'Voz Antiga',
      text: 'A porta se abriu para a Fase 4, o Cemitério Subterrâneo. Prepare-se para o Minotauro!',
    },
  ],
  4: [
    {
      speaker: 'hero',
      name: 'Viajante',
      text: 'Venci o Minotauro e passei da Fase 4! As lápides ficaram para trás.',
    },
    {
      speaker: 'spirit',
      name: 'Voz Antiga',
      text: 'Excelente! A próxima parada é a Fase 5, o Salão do Labirinto. Fique alerta ao Necromante.',
    },
  ],
  5: [
    {
      speaker: 'hero',
      name: 'Viajante',
      text: 'Passei da Fase 5! Cheguei à metade da jornada depois de vencer o Necromante.',
    },
    {
      speaker: 'spirit',
      name: 'Voz Antiga',
      text: 'Agora siga para a Fase 6, a Câmara dos Cristais. Cuidado com os lasers vermelhos!',
    },
  ],
  6: [
    {
      speaker: 'hero',
      name: 'Viajante',
      text: 'Passei da Fase 6 ileso pelos cristais e abri a porta trancada!',
    },
    {
      speaker: 'spirit',
      name: 'Voz Antiga',
      text: 'Continue! A Fase 7 é a Fortaleza de Gelo — o Golem de Pedra guarda a próxima chave.',
    },
  ],
  7: [
    {
      speaker: 'hero',
      name: 'Viajante',
      text: 'Derrubei o Golem e passei da Fase 7! O frio não vai me deter.',
    },
    {
      speaker: 'spirit',
      name: 'Voz Antiga',
      text: 'Faltam só duas fases antes do Boss! Avance para a Fase 8, o Santuário Sombrio.',
    },
  ],
  8: [
    {
      speaker: 'hero',
      name: 'Viajante',
      text: 'Passei da Fase 8! Já consigo sentir a energia pesada lá no fundo da caverna.',
    },
    {
      speaker: 'spirit',
      name: 'Voz Antiga',
      text: 'Vamos para a Fase 9, as Catacumbas do Abismo. Depois dela vem o Boss final!',
    },
  ],
  9: [
    {
      speaker: 'hero',
      name: 'Viajante',
      text: 'Passei da Fase 9! Limpei todas as catacumbas e estou pronto para o confronto final.',
    },
    {
      speaker: 'spirit',
      name: 'Voz Antiga',
      text: 'Chegou a hora: a próxima porta leva à Fase 10 — derrote a Besta da Caverna (100 de vida)!',
    },
  ],
};

export const VICTORY_STORY: StoryLine[] = [
  {
    speaker: 'spirit',
    name: 'Voz Antiga',
    text: 'Você conseguiu... derrotou o Boss de 100 de vida e atravessou todas as 10 fases!',
  },
  {
    speaker: 'hero',
    name: 'Viajante',
    text: 'As Cavernas Perdidas finalmente estão em paz. Que venha a próxima aventura!',
  },
];
