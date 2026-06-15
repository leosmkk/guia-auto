/**
 * Testes de arquitetura (equivalente ao ArchUnit no ecossistema Node).
 * Garante as regras de dependência da Clean Architecture:
 *   domain -> não depende de ninguém
 *   application -> só depende de domain
 *   infrastructure/presentation -> podem depender para dentro, nunca o contrário
 */
module.exports = {
  forbidden: [
    {
      name: 'dominio-nao-depende-de-camadas-externas',
      severity: 'error',
      comment:
        'A camada de domínio deve ser pura: não pode importar application, infrastructure, presentation ou shared.',
      from: { path: '^src/modules/[^/]+/domain' },
      to: {
        path: '^src/(modules/[^/]+/(application|infrastructure|presentation)|shared)',
      },
    },
    {
      name: 'aplicacao-nao-depende-de-infra-ou-presentation',
      severity: 'error',
      comment:
        'Use cases dependem apenas do domínio (portas). Implementações concretas são injetadas.',
      from: { path: '^src/modules/[^/]+/application' },
      to: { path: '^src/modules/[^/]+/(infrastructure|presentation)' },
    },
    {
      name: 'dominio-nao-depende-de-frameworks',
      severity: 'error',
      comment: 'O domínio não conhece NestJS, Mongoose ou Service Bus.',
      from: { path: '^src/modules/[^/]+/domain' },
      to: {
        dependencyTypes: ['npm'],
        pathNot: '^(typescript|tslib)',
      },
    },
    {
      name: 'sem-dependencias-circulares',
      severity: 'error',
      from: {},
      to: { circular: true, dependencyTypesNot: ['type-only'] },
    },
  ],
  options: {
    doNotFollow: { path: 'node_modules' },
    tsPreCompilationDeps: true,
    tsConfig: { fileName: 'tsconfig.json' },
    exclude: { path: '\\.spec\\.ts$' },
  },
};
